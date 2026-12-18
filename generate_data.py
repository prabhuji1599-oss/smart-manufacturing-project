"""Generates realistic SIMULATED manufacturing datasets (seeded, reproducible)."""
import numpy as np, pandas as pd
rng = np.random.default_rng(42)
OUT = "data/"
suppliers = pd.DataFrame([
 ("S01","Precision Alloys Pune","India",9,.94,.012,1.00),("S02","Shenzhen MicroTech","China",28,.81,.031,.82),
 ("S03","Bavaria Drive Systems","Germany",21,.92,.009,1.25),("S04","Chennai Castings","India",12,.88,.022,.95),
 ("S05","Nippon Sensors","Japan",24,.96,.006,1.30),("S06","Gujarat Polymers","India",7,.90,.018,.90),
 ("S07","Texas Electronics","USA",18,.85,.015,1.15),("S08","Vietnam Wiring Co","Vietnam",22,.78,.040,.78),
],columns=["supplier_id","supplier","country","lead_time_days","base_on_time","base_defect","price_index"])
skus_raw = [
 ("Steel Sheet 2mm","Metals",52,1800),("Aluminium Bar 40mm","Metals",190,900),("Copper Wire 2.5mm","Metals",340,700),
 ("Brass Fitting","Metals",45,1200),("Bearing 6204","Mechanical",120,1500),("Gearbox Housing","Mechanical",860,220),
 ("Servo Motor 750W","Mechanical",5400,60),("Drive Belt","Mechanical",95,800),("PLC Controller","Electronics",9800,35),
 ("PCB Assembly","Electronics",640,400),("Proximity Sensor","Electronics",780,300),("Power Relay","Electronics",210,650),
 ("Cable Harness","Electronics",310,520),("LED Indicator","Electronics",18,3000),("ABS Granules (kg)","Polymers",165,2200),
 ("Nylon Gear Blank","Polymers",70,1000),("Rubber Gasket","Polymers",22,2800),("PVC Conduit","Polymers",38,1500),
 ("Hydraulic Valve","Hydraulics",2300,90),("Hydraulic Hose","Hydraulics",410,280),("Pump Seal Kit","Hydraulics",260,350),
 ("Fasteners M8 (box)","Consumables",150,1400),("Cutting Oil (L)","Consumables",210,600),("Packaging Carton","Consumables",14,3500)]
cat_sup = {"Metals":["S01","S04"],"Mechanical":["S03","S04"],"Electronics":["S02","S05","S07"],
           "Polymers":["S06","S01"],"Hydraulics":["S03","S07"],"Consumables":["S06","S08"]}
rows=[]
for i,(n,c,cost,base) in enumerate(skus_raw):
    s=rng.choice(cat_sup[c]); lt=int(suppliers.set_index("supplier_id").loc[s,"lead_time_days"])
    rows.append((f"SKU{i+1:03d}",n,c,s,cost,base,lt))
skus=pd.DataFrame(rows,columns=["sku","name","category","supplier_id","unit_cost","base_weekly","lead_time_days"])
weeks=pd.date_range("2025-01-06",periods=102,freq="W-MON")  # ends Dec 2026
dem=[]
for _,r in skus.iterrows():
    t=np.arange(len(weeks)); seas=1+.18*np.sin(2*np.pi*(t%52)/52+rng.uniform(0,6.28))
    trend=1+rng.uniform(-.1,.35)*t/len(weeks)
    promo=np.where(rng.random(len(weeks))<.04,rng.uniform(1.3,1.8),1)
    u=np.maximum(0,rng.normal(r.base_weekly/4.3*seas*trend*promo,r.base_weekly/4.3*.10)).round()
    dem.append(pd.DataFrame({"week":weeks,"sku":r.sku,"units":u.astype(int)}))
demand=pd.concat(dem)
# inventory snapshot: mix of healthy / short / overstocked, with open POs
inv=[]
for _,r in skus.iterrows():
    d=demand[demand.sku==r.sku].units.tail(12).mean(); mode=rng.choice(["ok","low","over"],p=[.5,.25,.25])
    cover={"ok":rng.uniform(5,9),"low":rng.uniform(.8,3),"over":rng.uniform(16,30)}[mode]
    inv.append((r.sku,int(d*cover),int(d*rng.uniform(0,1.5)) if mode!="over" else 0))
inventory=pd.DataFrame(inv,columns=["sku","on_hand","on_order"])
# purchase order history
po=[];k=1
for _,r in skus.iterrows():
    s=suppliers.set_index("supplier_id").loc[r.supplier_id]
    for _ in range(rng.integers(10,16)):
        od=pd.Timestamp("2025-01-06")+pd.Timedelta(days=int(rng.integers(0,600)))
        prom=od+pd.Timedelta(days=int(s.lead_time_days))
        late=0 if rng.random()<s.base_on_time else int(rng.integers(2,14))
        qty=int(r.base_weekly*rng.uniform(1,3)); dq=int(rng.binomial(qty,s.base_defect))
        po.append((f"PO{k:05d}",r.supplier_id,r.sku,od,prom,prom+pd.Timedelta(days=late),qty,dq,round(r.unit_cost*s.price_index*rng.uniform(.95,1.05),2)));k+=1
pos=pd.DataFrame(po,columns=["po_id","supplier_id","sku","order_date","promised_date","received_date","qty","defect_qty","unit_price"])
suppliers.to_csv(OUT+"suppliers.csv",index=False);skus.to_csv(OUT+"skus.csv",index=False)
demand.to_csv(OUT+"demand_weekly.csv",index=False);inventory.to_csv(OUT+"inventory.csv",index=False);pos.to_csv(OUT+"purchase_orders.csv",index=False)
print({n:len(d) for n,d in dict(suppliers=suppliers,skus=skus,demand=demand,inventory=inventory,po=pos).items()})
