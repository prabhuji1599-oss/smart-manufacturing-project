import streamlit as st, pandas as pd, numpy as np, plotly.express as px, plotly.graph_objects as go
import engine
st.set_page_config(page_title="AI Smart Manufacturing SCM",page_icon="🏭",layout="wide")

@st.cache_data
def get(z,rw):
    D=engine.load(); return D,engine.policy(D,z,rw),engine.supplier_scores(D)

st.sidebar.title("🏭 Smart SCM")
st.sidebar.caption("AI-Powered Inventory & Supply Chain · Group 6 · Simulated data")
z=st.sidebar.select_slider("Service level",[1.28,1.65,2.05,2.33],1.65,format_func=lambda v:{1.28:"90%",1.65:"95%",2.05:"98%",2.33:"99%"}[v])
rw=st.sidebar.slider("Review period (weeks)",1,8,4)
D,pol,sc=get(z,rw)
cat=st.sidebar.multiselect("Category",sorted(pol.category.unique()),sorted(pol.category.unique()))
P=pol[pol.category.isin(cat)]
tabs=st.tabs(["📊 Dashboard","📈 AI Forecast","🚨 Alerts","🛒 Reorders","🤝 Suppliers","💬 AI Assistant"])

with tabs[0]:
    c=st.columns(5)
    c[0].metric("Inventory value",f"₹{P.stock_value.sum()/1e5:,.1f} L")
    c[1].metric("Shortage-risk SKUs",int(P.status.str.startswith("🔴").sum()))
    c[2].metric("Overstock SKUs",int(P.status.str.startswith("🟡").sum()))
    c[3].metric("Excess capital locked",f"₹{P.excess_value.sum()/1e5:,.1f} L")
    c[4].metric("Forecast MAPE",f"{P.mape.mean():.1f}%",f"{P.mape.mean()-P.naive_mape.mean():.1f} pts vs naive",delta_color="inverse")
    a,b=st.columns(2)
    a.plotly_chart(px.pie(P,names="status",values="stock_value",hole=.5,title="Stock value by health status",
        color="status",color_discrete_map={"🟢 Healthy":"#2E9E6B","🟡 Overstock":"#E5B800","🟠 Reorder now":"#F08A24","🔴 Shortage risk":"#D64545"}),width="stretch")
    b.plotly_chart(px.bar(P.sort_values("cover_wks"),x="name",y="cover_wks",color="status",title="Weeks of cover by SKU",
        color_discrete_map={"🟢 Healthy":"#2E9E6B","🟡 Overstock":"#E5B800","🟠 Reorder now":"#F08A24","🔴 Shortage risk":"#D64545"}),width="stretch")
    st.dataframe(P[["sku","name","category","supplier","on_hand","on_order","fc_wk","rop","safety","cover_wks","status"]],hide_index=True,width="stretch")

with tabs[1]:
    sku=st.selectbox("SKU",P.sku,format_func=lambda s:f"{s} – {pol.set_index('sku').loc[s,'name']}")
    y=D["dem"][D["dem"].sku==sku].sort_values("week"); fc,mape,naive,sd=engine.forecast(y.units.values,12)
    fd=pd.date_range(y.week.iloc[-1]+pd.Timedelta(weeks=1),periods=12,freq="W-MON")
    f=go.Figure(); f.add_scatter(x=y.week,y=y.units,name="Actual demand")
    f.add_scatter(x=fd,y=fc,name="AI forecast",line=dict(dash="dash",color="#E5530F"))
    f.add_scatter(x=list(fd)+list(fd[::-1]),y=list(fc+1.65*sd)+list((fc-1.65*sd).clip(0)[::-1]),fill="toself",line=dict(width=0),fillcolor="rgba(229,83,15,.15)",name="90% band")
    f.update_layout(title="Weekly demand & 12-week forecast",height=420); st.plotly_chart(f,width="stretch")
    k=st.columns(3); k[0].metric("AI model MAPE (12-wk backtest)",f"{mape:.1f}%"); k[1].metric("Naïve baseline MAPE",f"{naive:.1f}%"); k[2].metric("Next 4-wk demand",f"{fc[:4].sum():,.0f} units")
    st.caption("Model: Ridge autoregression on 4 lags + annual seasonality + trend, recursive 12-week horizon (scikit-learn).")

with tabs[2]:
    al=P[P.status!="🟢 Healthy"].sort_values("status")
    st.subheader("Stock alerts"); 
    for _,r in al.iterrows():
        msg=f"**{r['name']}** ({r.sku}) – {r.on_hand:,} on hand · {r.cover_wks} wks cover · reorder point {r.rop:,} · lead time {r.lead_days}d"
        (st.error if r.status.startswith("🔴") else st.warning if r.status.startswith(("🟠","🟡")) else st.info)(f"{r.status}: {msg}")
    if al.empty: st.success("No alerts.")

with tabs[3]:
    R=P[P.reorder_qty>0].sort_values("order_value",ascending=False)
    st.subheader("Automated reorder recommendations")
    st.caption("Order-up-to level = forecast × (lead time + review period) + safety stock − on hand − on order")
    R=R.assign(approve=True); ed=st.data_editor(R[["approve","sku","name","supplier","reorder_qty","unit_cost","order_value","status"]],hide_index=True,width="stretch",disabled=["sku","name","supplier","order_value","status"])
    tot=(ed.reorder_qty*ed.unit_cost)[ed.approve].sum(); st.metric("Approved PO value",f"₹{tot:,.0f}")
    if st.button("✅ Generate purchase orders"):
        po=ed[ed.approve].assign(po_date=pd.Timestamp.today().date()); st.success(f"{len(po)} draft POs created (simulated ERP push).")
        st.download_button("Download POs (CSV)",po.to_csv(index=False),"draft_purchase_orders.csv")

with tabs[4]:
    S=sc.copy(); a,b=st.columns(2)
    a.plotly_chart(px.bar(S,x="supplier",y="score",color="tier",title="Supplier scorecard (OTD 45% · quality 35% · cost 20%)"),width="stretch")
    b.plotly_chart(px.scatter(S,x="on_time",y="defect_rate",size="spend",color="tier",hover_name="supplier",title="On-time delivery vs defect rate (bubble = spend)"),width="stretch")
    S["on_time"]=(S.on_time*100).round(1); S["defect_rate"]=(S.defect_rate*100).round(2)
    st.dataframe(S[["supplier","country","orders","on_time","defect_rate","avg_delay","price_index","spend","score","tier"]],hide_index=True,width="stretch")

with tabs[5]:
    st.subheader("AI business assistant")
    import os
    key=st.text_input("Gemini API key (optional – or set GEMINI_API_KEY)",type="password")
    if key: os.environ["GEMINI_API_KEY"]=key
    if "chat" not in st.session_state: st.session_state.chat=[]
    ex=st.columns(4)
    for i,q in enumerate(["Which SKUs are at shortage risk?","What should I reorder this week?","Where is capital locked in overstock?","Which supplier should we review?"]):
        if ex[i].button(q,width="stretch"): st.session_state.pending=q
    for m in st.session_state.chat: st.chat_message(m["role"]).write(m["content"])
    q=st.chat_input("Ask about inventory, suppliers, reorders…") or st.session_state.pop("pending",None)
    if q:
        st.chat_message("user").write(q); ans,src=engine.ask(q,pol,sc,st.session_state.chat)
        st.chat_message("assistant").write(ans); st.caption(f"Source: {src}")
        st.session_state.chat+=[{"role":"user","content":q},{"role":"assistant","content":ans}]
