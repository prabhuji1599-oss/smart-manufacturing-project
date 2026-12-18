"""Analytics engine: forecasting, inventory policy, supplier scoring, AI assistant."""
import os, json, numpy as np, pandas as pd, requests
from sklearn.linear_model import Ridge

def load():
    d="data/"; r=lambda f,**k: pd.read_csv(d+f,**k)
    return dict(skus=r("skus.csv"),sup=r("suppliers.csv"),dem=r("demand_weekly.csv",parse_dates=["week"]),
                inv=r("inventory.csv"),po=r("purchase_orders.csv",parse_dates=["order_date","promised_date","received_date"]))

def _feat(hist,t):
    lags=[hist[-k] for k in (1,2,3,4)]
    return lags+[np.sin(2*np.pi*(t%52)/52),np.cos(2*np.pi*(t%52)/52),t/100]

def _fit(y):
    X=[];Y=[]
    for t in range(4,len(y)): X.append(_feat(list(y[:t]),t));Y.append(y[t])
    return Ridge(alpha=1.0).fit(np.array(X),np.array(Y))

def forecast(y,h=12):
    """AI demand forecast: Ridge autoregression + seasonality, recursive. Returns (fc, mape_backtest, resid_std)."""
    y=np.asarray(y,float); test=12
    m=_fit(y[:-test]); hist=list(y[:-test]); pred=[]
    for t in range(len(y)-test,len(y)):
        p=max(0,m.predict([_feat(hist,t)])[0]); pred.append(p); hist.append(y[t])  # one-step-ahead
    mape=float(np.mean(np.abs(y[-test:]-pred)/np.maximum(y[-test:],1))*100)
    naive=float(np.mean(np.abs(y[-test:]-np.r_[y[-test-1],y[-test:-1]])/np.maximum(y[-test:],1))*100)
    sd=float(np.std(y[-test:]-pred))
    m=_fit(y); hist=list(y); fc=[]
    for i in range(h):
        p=max(0,m.predict([_feat(hist,len(y)+i)])[0]); fc.append(p); hist.append(p)
    return np.array(fc),mape,naive,sd

def policy(D,service_z=1.65,review_weeks=4):
    """Per-SKU forecast, reorder point, status and recommended order qty."""
    rows=[]
    sup=D["sup"].set_index("supplier_id"); inv=D["inv"].set_index("sku")
    for _,s in D["skus"].iterrows():
        y=D["dem"][D["dem"].sku==s.sku].sort_values("week").units.values
        fc,mape,naive,sd=forecast(y); lt=s.lead_time_days/7
        wk=fc[:4].mean(); ss=service_z*max(sd,y[-12:].std())*np.sqrt(lt)
        rop=wk*lt+ss; on=inv.loc[s.sku,"on_hand"]; oo=inv.loc[s.sku,"on_order"]; pos=on+oo
        target=wk*(lt+review_weeks)+ss; qty=max(0,int(np.ceil(target-pos)))
        cover=on/max(wk,1)
        status="🔴 Shortage risk" if on<rop*0.75 or cover<lt else "🟠 Reorder now" if pos<=rop else "🟡 Overstock" if cover>14 else "🟢 Healthy"
        rows.append(dict(sku=s.sku,name=s["name"],category=s.category,supplier=sup.loc[s.supplier_id,"supplier"],supplier_id=s.supplier_id,
            unit_cost=s.unit_cost,lead_days=s.lead_time_days,on_hand=on,on_order=oo,fc_wk=round(wk),rop=round(rop),safety=round(ss),
            cover_wks=round(cover,1),status=status,reorder_qty=qty if status.startswith(("🔴","🟠")) else 0,
            order_value=qty*s.unit_cost if status.startswith(("🔴","🟠")) else 0,stock_value=on*s.unit_cost,
            excess_value=max(0,on-wk*10)*s.unit_cost if status.startswith("🟡") else 0,mape=round(mape,1),naive_mape=round(naive,1)))
    return pd.DataFrame(rows)

def supplier_scores(D):
    p=D["po"].copy(); p["delay"]=(p.received_date-p.promised_date).dt.days
    g=p.groupby("supplier_id").agg(orders=("po_id","count"),on_time=("delay",lambda x:(x<=0).mean()),avg_delay=("delay","mean"),
        defect=("defect_qty","sum"),qty=("qty","sum"),spend=("unit_price",lambda x:0)).reset_index()
    p["spend"]=p.qty*p.unit_price; g["spend"]=g.supplier_id.map(p.groupby("supplier_id").spend.sum())
    g["defect_rate"]=g.defect/g.qty
    g=g.merge(D["sup"][["supplier_id","supplier","country","price_index","lead_time_days"]],on="supplier_id")
    g["score"]=(100*(.45*g.on_time+.35*(1-np.minimum(g.defect_rate/.05,1))+.20*(1-np.minimum((g.price_index-.75)/.6,1)))).round(1)
    g["tier"]=pd.cut(g.score,[0,70,82,101],labels=["C – Review","B – Watch","A – Preferred"])
    return g.sort_values("score",ascending=False)

def context_for_ai(pol,sc):
    return ("INVENTORY POLICY TABLE:\n"+pol[["sku","name","supplier","on_hand","on_order","fc_wk","rop","cover_wks","status","reorder_qty","order_value"]].to_csv(index=False)
            +"\nSUPPLIER SCORES:\n"+sc[["supplier","country","on_time","defect_rate","avg_delay","score","tier"]].round(3).to_csv(index=False))

def rule_based(q,pol,sc):
    ql=q.lower()
    if any(w in ql for w in ("short","stockout","risk","critical")):
        d=pol[pol.status.str.startswith("🔴")]; return "**Shortage-risk SKUs:**\n"+"\n".join(f"- {r['name']}: {r.on_hand} on hand vs reorder point {r.rop}; order {r.reorder_qty} from {r.supplier}" for _,r in d.iterrows()) if len(d) else "No SKUs are at critical shortage risk."
    if "over" in ql or "excess" in ql:
        d=pol[pol.status.str.startswith("🟡")]; return "**Overstocked SKUs (>14 weeks cover):**\n"+"\n".join(f"- {r['name']}: {r.cover_wks} weeks cover, ₹{r.stock_value:,.0f} tied up" for _,r in d.iterrows())
    if "supplier" in ql or "vendor" in ql:
        b,w=sc.iloc[0],sc.iloc[-1]; return f"Best supplier: **{b.supplier}** (score {b.score}). Weakest: **{w.supplier}** (score {w.score}, on-time {w.on_time:.0%}, defects {w.defect_rate:.1%}). Consider shifting volume away from tier C suppliers."
    if "reorder" in ql or "order" in ql or "buy" in ql:
        d=pol[pol.reorder_qty>0].sort_values("order_value",ascending=False).head(8); return f"**{(pol.reorder_qty>0).sum()} SKUs need ordering (₹{pol.order_value.sum():,.0f}).** Top items:\n"+"\n".join(f"- {r['name']}: {r.reorder_qty} units (₹{r.order_value:,.0f}) → {r.supplier}" for _,r in d.iterrows())
    return ("I'm running in offline mode (no Gemini key). Ask about **shortages, overstock, suppliers, or reorders**, "
            "or add `GEMINI_API_KEY` for free-form answers.")

def ask(q,pol,sc,history=()):
    key=os.getenv("GEMINI_API_KEY")
    if not key: return rule_based(q,pol,sc),"offline rules"
    model=os.getenv("GEMINI_MODEL","gemini-2.5-flash")
    sys="You are an AI supply-chain advisor for a manufacturer (currency INR). Answer concisely using ONLY the data given; give numbers and a clear recommendation.\n"+context_for_ai(pol,sc)
    contents=[{"role":"user" if m["role"]=="user" else "model","parts":[{"text":m["content"]}]} for m in history]+[{"role":"user","parts":[{"text":q}]}]
    try:
        r=requests.post(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",params={"key":key},
            json={"system_instruction":{"parts":[{"text":sys}]},"contents":contents},timeout=40)
        r.raise_for_status(); return r.json()["candidates"][0]["content"]["parts"][0]["text"],f"Gemini ({model})"
    except Exception as e: return rule_based(q,pol,sc)+f"\n\n_(Gemini unavailable: {type(e).__name__}; used offline rules.)_","offline rules"
