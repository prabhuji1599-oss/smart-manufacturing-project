const pptxgen=require("pptxgenjs");
const pres=new pptxgen(); pres.layout="LAYOUT_16x9";
pres.title="AI-Powered Smart Manufacturing – Intelligent Inventory & Supply Chain"; pres.author="Group 6";
pres.theme={headFontFace:"Calibri",bodyFontFace:"Calibri"};
const NAVY="0B2545",TEAL="13A89E",ORG="E5530F",LIGHT="F2F6FA",GRAY="5B6770",WHITE="FFFFFF",AMB="E5B800",RED="D64545",GRN="2E9E6B";
pres.defineSlideMaster({title:"MAIN",background:{color:WHITE},
  objects:[{rect:{x:0,y:0,w:10,h:0.12,fill:{color:NAVY}}},{rect:{x:0,y:0.12,w:1.6,h:0.05,fill:{color:TEAL}}}],
  slideNumber:{x:9.3,y:5.25,w:0.4,h:0.25,fontFace:"Calibri",fontSize:9,color:GRAY}});
const T=(s,t,x,y,w,h,o={})=>s.addText(t,Object.assign({x,y,w,h,fontFace:"Calibri",fontSize:12,color:NAVY,valign:"top",margin:0,isTextBox:true},o));
const card=(s,x,y,w,h,fill=LIGHT,line)=>s.addShape(pres.shapes.RECTANGLE,{x,y,w,h,fill:{color:fill},line:{color:line||fill,width:1}});
const bl=(arr,o={})=>arr.map((t,i)=>({text:t,options:Object.assign({bullet:true,breakLine:i<arr.length-1,paraSpaceAfter:5},o)}));
function slide(req,title,name,id,notes){const s=pres.addSlide({masterName:"MAIN"});
  T(s,req,0.4,0.28,9,0.22,{fontSize:10,bold:true,color:TEAL,charSpacing:1});
  T(s,title,0.4,0.5,9.2,0.55,{fontSize:24,bold:true});
  T(s,`Presenter: ${name} (${id})  |  Group 6 · AI-Powered Smart Manufacturing`,0.4,5.27,8.6,0.22,{fontSize:9,color:GRAY});
  s.addNotes(notes);return s;}

// 1 ---------------------------------------------------------------
let s=slide("1 · INDUSTRY UNDERSTANDING & STAKEHOLDERS","Discrete manufacturing: a network, not a factory","Naredla Premkumar","MBA/3043/11",
`Good morning everyone. I am Naredla Premkumar, and I will open Group 6's project: AI-Powered Smart Manufacturing – Intelligent Inventory and Supply Chain Management. Our brief was to understand the sector before building anything, so let me start there. A discrete manufacturer converts purchased materials and components into finished machines or products. Its profit depends on one balancing act: keep production running without tying up cash in stock. On the right you can see the stakeholder network. Suppliers provide raw materials and parts; logistics partners move them; distributors and OEM customers pull finished goods; regulators set quality and trade rules; and technology partners provide ERP, automation and cloud. A delay or demand swing at any one node ripples across all of them, which is why inventory and supply chain became the focus of our project.`);
T(s,"What the sector does",0.4,1.2,4.2,0.3,{fontSize:14,bold:true,color:TEAL});
T(s,bl(["Buys raw materials and components, converts them on production lines, and sells finished goods through OEMs and distributors",
 "Runs on bills of materials, lead times, minimum order quantities and tight delivery promises",
 "Working capital is dominated by inventory: our simulated plant holds ₹63.7 lakh across 24 SKUs",
 "Core tension: stock-outs stop the line, excess stock locks up cash"],{fontSize:12}),0.4,1.55,4.2,3.4);
const cx=7.2,cy=3.1;
s.addShape(pres.shapes.OVAL,{x:cx-0.8,y:cy-0.45,w:1.6,h:0.9,fill:{color:NAVY},line:{color:NAVY}});
T(s,"Manufacturer",cx-0.8,cy-0.45,1.6,0.9,{color:WHITE,bold:true,align:"center",valign:"middle",fontSize:13});
const nodes=[["Suppliers\n(materials, parts)",5.0,1.25],["Logistics / 3PL",7.35,1.25-0.0],["Regulators\n(quality, trade)",8.55,2.2],["OEM & end customers",8.1,4.3],["Distributors",5.65,4.3],["Tech partners\n(ERP, cloud)",4.95,2.65]];
const pos=[[4.95,1.3],[7.45,1.3],[8.3,2.45],[8.0,4.2],[5.0,4.2],[4.85,2.7]];
nodes.forEach((n,i)=>{const [px,py]=pos[i];const nx=px+0.7,ny=py+0.3,dx=cx-nx,dy=cy-ny;s.addShape(pres.shapes.LINE,{x:Math.min(nx,cx),y:Math.min(ny,cy),w:Math.abs(dx)||0.01,h:Math.abs(dy)||0.01,flipV:dx*dy<0,line:{color:"9FB0C2",width:1.25}});});
s.addShape(pres.shapes.OVAL,{x:cx-0.8,y:cy-0.45,w:1.6,h:0.9,fill:{color:NAVY},line:{color:NAVY}});T(s,"Manufacturer",cx-0.8,cy-0.45,1.6,0.9,{color:WHITE,bold:true,align:"center",valign:"middle",fontSize:13});
nodes.forEach((n,i)=>{const [px,py]=pos[i];card(s,px,py,1.4,0.6,WHITE,TEAL);T(s,n[0],px,py,1.4,0.6,{align:"center",valign:"middle",fontSize:10.5,bold:true});});

// 2 ---------------------------------------------------------------
s=slide("2 · DATA INTENSITY ASSESSMENT","Highly data-intensive, yet insight-poor","Yati Varshney","MBA/3082/11",
`Hello, I am Yati Varshney. Slide two answers the question: how data-intensive is manufacturing? Our assessment is that it is high. Look at the chart: we scored the sector from one to five on volume, velocity, variety, veracity and decision value. Volume and velocity are high because machines, sensors and transactions generate records every second. Variety is also high, from structured ERP orders to supplier emails and sensor streams. The important message is on the right: data intensive does not mean digitally mature. Most plants store data in disconnected ERP modules, spreadsheets and supplier portals, so veracity scores lower. Our prototype mirrors this with five linked datasets: SKUs, suppliers, weekly demand, inventory and 287 historical purchase orders.`);
s.addChart(pres.charts.BAR,[{name:"Rating (1–5)",labels:["Volume","Velocity","Variety","Veracity (quality)","Decision value"],values:[4.5,4,4.5,2.5,5]}],
 {x:0.4,y:1.2,w:4.6,h:3.2,barDir:"bar",chartColors:[TEAL],showTitle:true,title:"Data-intensity scorecard (team assessment)",titleFontSize:12,titleColor:NAVY,
  showValue:true,dataLabelFormatCode:"0.0",dataLabelPosition:"outEnd",dataLabelColor:NAVY,dataLabelFontSize:11,valAxisMaxVal:5,valAxisMinVal:0,valAxisLabelColor:GRAY,catAxisLabelColor:NAVY,catAxisLabelFontSize:11,
  valGridLine:{color:"E3E8EE",size:0.5},catGridLine:{style:"none"},showLegend:false,catAxisOrientation:"maxMin"});
T(s,"Rating is the group's qualitative judgement, not a measured statistic.",0.4,4.45,4.6,0.3,{fontSize:9.5,italic:true,color:GRAY});
T(s,"Data generated, stored and exchanged",5.3,1.2,4.3,0.3,{fontSize:14,bold:true,color:TEAL});
T(s,bl(["Generated: machine/PLC signals, quality checks, goods receipts, demand orders","Stored: ERP, MES, warehouse systems, Excel files","Exchanged: purchase orders, ASNs and invoices with suppliers; forecasts with customers","Prototype data: 24 SKUs · 8 suppliers · 2,448 weekly demand rows · 287 POs"],{fontSize:12}),5.3,1.55,4.3,2.2);
card(s,5.3,3.9,4.3,1.1,"FFF3EC",ORG);
T(s,[{text:"Key insight  ",options:{bold:true,color:ORG}},{text:"Data-intensive ≠ digitally mature. Fragmented, siloed data is why decisions are still made on experience and spreadsheets."}],5.45,3.98,4.0,0.95,{fontSize:11.5,valign:"middle"});

// 3 ---------------------------------------------------------------
s=slide("3 · DIGITAL TRANSFORMATION JOURNEY","From mechanisation to agentic AI","Prabhanshu Jain","MBA/3050/11",
`I am Prabhanshu Jain, and I will walk you through how technology has reshaped manufacturing. Read the timeline left to right. First, mechanisation and mass production. Second, automation, with PLCs and the first ERP and MRP systems that digitised orders and inventory. Third, Industry 4.0: sensors, cloud and connected plants gave real-time visibility. Fourth, the AI era, where machine learning predicts demand and failures. And now the agentic era, where AI agents grounded in business context recommend and even execute decisions. Below the timeline you see the four lenses our assignment asks for: business model, operations, customer experience and value creation. Our project sits at the AI and agentic stages, because planning inventory is exactly where prediction pays off.`);
const st=[["Mechanisation","1800s–1960s","Steam, assembly lines, mass production",GRAY],["Automation","1970s–2000s","PLCs, MRP/ERP, barcode tracking",GRAY],["Industry 4.0","2010s","IoT, cloud, MES, real-time dashboards",TEAL],["AI era","2020–2025","ML forecasting, predictive maintenance, GenAI copilots",TEAL],["Agentic era","2026 →","Agents grounded in business context act on decisions",ORG]];
s.addShape(pres.shapes.LINE,{x:0.7,y:1.55,w:8.6,h:0,line:{color:"B8C4D0",width:2}});
st.forEach((e,i)=>{const x=0.4+i*1.86;s.addShape(pres.shapes.OVAL,{x:x+0.7,y:1.42,w:0.26,h:0.26,fill:{color:e[3]},line:{color:WHITE,width:2}});
 card(s,x,1.8,1.75,1.55,LIGHT);T(s,e[0],x+0.1,1.88,1.55,0.3,{fontSize:13,bold:true,color:e[3]===GRAY?NAVY:e[3]});
 T(s,e[1],x+0.1,2.18,1.55,0.22,{fontSize:10,color:GRAY,bold:true});T(s,e[2],x+0.1,2.45,1.55,0.85,{fontSize:11});});
T(s,"What technology changed",0.4,3.55,9,0.3,{fontSize:14,bold:true,color:TEAL});
[["Business model","Product → outcome-based service, supplier collaboration platforms"],["Operations","Manual planning → real-time, predictive, automated replenishment"],["Customer experience","Longer promises → reliable delivery and traceability"],["Value creation","Cost cutting → working-capital release and resilience"]].forEach((e,i)=>{const x=0.4+i*2.33;card(s,x,3.9,2.2,1.2,WHITE,"D5DDE6");T(s,e[0],x+0.1,3.97,2.0,0.25,{fontSize:11.5,bold:true,color:NAVY});T(s,e[1],x+0.1,4.25,2.0,0.8,{fontSize:10.5,color:GRAY});});

// 4 ---------------------------------------------------------------
s=slide("4 · UNRESOLVED BUSINESS PROBLEM","Inventory is still managed reactively","Pooja Gautam","MBA/2055/11",
`I am Pooja Gautam, and I will define the problem. Even with ERP in place, planners decide what to buy using static reorder points and spreadsheets. That creates two simultaneous failures. First, shortages: in our simulated plant, six of 24 materials are below the level needed to cover supplier lead time, which would stop production. Second, overstock: six materials hold about 24 lakh rupees of stock, and roughly 10 lakh is above what demand justifies. On top of this, supplier performance is invisible: Shenzhen MicroTech delivers on time only 68 percent of the time, yet nothing in the buying process reacts. The chart shows that overstock is a far bigger value than shortage, so the problem is as much about cash as about service. This is the gap our solution addresses.`);
T(s,"Where it hurts",0.4,1.2,4.3,0.3,{fontSize:14,bold:true,color:TEAL});
T(s,bl(["Static reorder points ignore seasonality, trends and promotions","Demand, stock and supplier data sit in separate systems","Manual spreadsheet reviews delay response by days","Supplier delays and defects are noticed only after a line stops","Result: shortages and excess stock at the same time"],{fontSize:12}),0.4,1.55,4.3,3.4);
[["6 of 24","SKUs at shortage risk",RED],["₹10.1 L","excess capital locked",AMB],["68%","worst supplier on-time",ORG]].forEach((e,i)=>{const x=4.95+i*1.58;card(s,x,1.2,1.5,0.95,LIGHT);T(s,e[0],x,1.27,1.5,0.45,{fontSize:20,bold:true,color:e[2],align:"center"});T(s,e[1],x+0.05,1.75,1.4,0.35,{fontSize:10,color:GRAY,align:"center"});});
s.addChart(pres.charts.DOUGHNUT,[{name:"Stock value (₹ lakh)",labels:["Healthy","Overstock","Shortage risk"],values:[36.3,23.9,3.4]}],
 {x:4.95,y:2.3,w:4.65,h:2.85,holeSize:55,chartColors:[GRN,AMB,RED],showTitle:true,title:"Stock value by health status (₹ lakh)",titleFontSize:12,titleColor:NAVY,
  showPercent:false,showValue:true,dataLabelColor:WHITE,dataLabelFontSize:11,showLegend:true,legendPos:"r",legendFontSize:11,legendColor:NAVY});

// 5 ---------------------------------------------------------------
s=slide("5 · PROPOSED DIGITAL TRANSFORMATION SOLUTION","An AI control tower for inventory and suppliers","Riya Manoj Bohra","MBA/3093/11",
`I am Riya Manoj Bohra, and I will present the solution. We propose an AI-powered control tower with four layers. Data sources feed ERP, warehouse and supplier records into a single store. The intelligence layer then does four jobs: it forecasts demand twelve weeks ahead; it converts the forecast into reorder points and safety stock; it scores suppliers on delivery, quality and price; and an assistant powered by Gemini answers planners' questions in plain language. The experience layer turns this into a dashboard, shortage and overstock alerts, and ready-to-approve purchase orders. The key point for feasibility: this runs today on a standard laptop with open-source Python, and can move to Azure without redesign.`);
const L=[["1  Data sources","ERP inventory\nPurchase orders\nWeekly demand\nSupplier records",GRAY],["2  Data layer","CSV / SQL store\nCleansing & joins\n(simulated data)",GRAY],["3  Intelligence","AI demand forecast\nReorder point & safety stock\nSupplier scorecard\nGemini assistant",TEAL],["4  Experience","Streamlit dashboard\nShortage / overstock alerts\nAuto reorder POs\nChat with your data",ORG]];
L.forEach((e,i)=>{const x=0.4+i*2.35;card(s,x,1.25,2.0,2.1,LIGHT);s.addShape(pres.shapes.RECTANGLE,{x,y:1.25,w:2.0,h:0.4,fill:{color:e[2]===GRAY?NAVY:e[2]},line:{color:e[2]===GRAY?NAVY:e[2]}});
 T(s,e[0],x+0.1,1.25,1.8,0.4,{color:WHITE,bold:true,fontSize:12.5,valign:"middle"});T(s,e[1],x+0.1,1.78,1.85,1.5,{fontSize:11.5});
 if(i<3)s.addShape(pres.shapes.RIGHT_ARROW,{x:x+2.02,y:2.15,w:0.3,h:0.3,fill:{color:TEAL},line:{color:TEAL}});});
[["How the AI works","Ridge autoregression on 4 lags + seasonality; order-up-to = forecast × (lead time + review) + safety stock − stock on order"],["Why it is feasible","Open-source stack, runs on a laptop, simulated data now; plugs into ERP via CSV/SQL later"],["What changes","From monthly spreadsheet reviews to daily, data-driven, one-click replenishment"]].forEach((e,i)=>{const x=0.4+i*3.1;card(s,x,3.6,2.95,1.5,WHITE,"D5DDE6");T(s,e[0],x+0.12,3.68,2.7,0.28,{fontSize:12.5,bold:true,color:TEAL});T(s,e[1],x+0.12,3.98,2.7,1.1,{fontSize:11});});

// 6 ---------------------------------------------------------------
s=slide("6 · MICROSOFT IGNITE 2026 TECHNOLOGIES","Mapping Ignite announcements to our solution","Yugesh Raut","MBA/3084/11",
`I am Yugesh Raut. The assignment asks us to map recent Microsoft Ignite announcements to our strategy, and Ignite 2026 in November was strongly about agents running in production. First, Microsoft IQ, which combines Work IQ, Fabric IQ, Foundry IQ and Web IQ with more than 350 connectors. Microsoft itself uses a supply-chain disruption as its example: an agent pointed at the orders model, supplier contracts and the decision owner. Second, Fabric IQ and Fabric apps, which give a governed, trusted data layer for our inventory and supplier data. Third, Microsoft Foundry Agent Service and Agent Optimizer, the production home for our assistant, with continuous evaluation. Fourth, Agent 365 for governance and cost control of agents. A caution: status varies. Some items are generally available, others such as ontologies are still in preview, so we propose a phased adoption.`);
const rows=[["Announcement (Ignite 2026)","What it is","How it powers our solution"],
["Microsoft IQ\n(Work · Fabric · Foundry · Web IQ)","Enterprise context layer, 350+ connectors, GA","Gives the assistant shared context on orders, supplier contracts and market news"],
["Fabric IQ & Fabric apps","Governed business data + apps on Fabric data (apps GA; ontology in preview)","Replaces CSVs with one trusted inventory & supplier data model"],
["Microsoft Foundry Agent Service + Agent Optimizer","Build, evaluate and continuously improve agents; A2A tool GA","Hosts our AI assistant and reorder agent; tunes accuracy and cost over time"],
["Agent 365 (governance & FinOps for agents)","Control, observe and cost-manage agents","Audit trail and approvals before agents raise purchase orders"]];
s.addTable(rows.map((r,ri)=>r.map(c=>({text:c,options:{bold:ri===0||false,color:ri===0?WHITE:NAVY,fill:{color:ri===0?NAVY:(ri%2?LIGHT:WHITE)},fontSize:ri===0?12:10.5,fontFace:"Calibri",valign:"middle"}}))),
 {x:0.4,y:1.2,w:9.2,colW:[2.5,3.1,3.6],rowH:[0.35,0.7,0.7,0.7,0.7],border:{type:"solid",color:"D5DDE6",pt:0.75},margin:[0.04,0.08,0.04,0.08]});
T(s,"Status as reported at Ignite (Nov 2026); several agent-context features remain in preview – we recommend a phased rollout. See references on slide 9.",0.4,4.55,9.2,0.5,{fontSize:10.5,italic:true,color:GRAY});

// 7 ---------------------------------------------------------------
s=slide("7 · WORKING PROTOTYPE & DEMONSTRATION","A live Streamlit application, built and tested","Kalesh Shinde","MBA/3028/11",
`I am Kalesh Shinde, and I will explain the working prototype. This is a real Streamlit application, not screenshots. It has six modules. The dashboard shows inventory value, shortage and overstock counts and forecast accuracy. The forecast tab lets you pick any SKU and see twelve weeks of predicted demand with a confidence band, and it backtests the model against a naive baseline. The alerts tab lists every SKU that needs attention. The reorder tab calculates quantities automatically, lets the planner approve lines and generates draft purchase orders as CSV. The supplier tab scores eight suppliers. And the assistant answers questions in English, using Gemini when an API key is provided, or an offline rule engine otherwise. For the demo I will show: dashboard, one forecast, reorder approval, and a question to the assistant.`);
[["📊 Dashboard","KPIs, stock health, weeks of cover"],["📈 AI Forecast","12-week forecast, 90% band, MAPE vs naive"],["🚨 Alerts","Shortage 🔴 · Reorder 🟠 · Overstock 🟡"],["🛒 Reorders","Order-up-to quantities, approve, export POs"],["🤝 Suppliers","Score = OTD 45% · quality 35% · cost 20%"],["💬 AI Assistant","Gemini or offline mode, plain-English Q&A"]].forEach((e,i)=>{const x=0.4+(i%2)*2.75,y=1.2+Math.floor(i/2)*1.2;card(s,x,y,2.6,1.05,LIGHT);T(s,e[0],x+0.12,y+0.1,2.4,0.3,{fontSize:13,bold:true,color:TEAL});T(s,e[1],x+0.12,y+0.45,2.4,0.55,{fontSize:11});});
T(s,"Live demo flow",6.1,1.2,3.5,0.3,{fontSize:14,bold:true,color:TEAL});
T(s,[1,2,3,4,5].map((n,i)=>({text:["Open dashboard: 6 shortage SKUs, ₹10.1 L excess","Pick a SKU: view AI forecast and accuracy","Open Reorders: approve lines, create POs","Check supplier tiers (Shenzhen = C)","Ask: “What should I reorder this week?”"][i],options:{bullet:{type:"number"},breakLine:i<4,paraSpaceAfter:6}})),6.1,1.55,3.5,2.3,{fontSize:12});
card(s,6.1,3.95,3.5,1.1,NAVY);T(s,[{text:"Run it\n",options:{bold:true,color:TEAL,fontSize:11}},{text:"pip install -r requirements.txt\nstreamlit run app.py",options:{fontFace:"Consolas",color:WHITE,fontSize:11}}],6.25,4.03,3.2,0.95,{valign:"middle"});

// 8 ---------------------------------------------------------------
s=slide("BUSINESS IMPACT","Better forecasts free up cash and protect service","Shalin Kumar","MBA/2073/11",
`I am Shalin Kumar, and I will cover business impact. In our prototype, the AI forecast achieved an average error of about 10.7 percent on a twelve-week holdout, versus 13.6 percent for a naive last-period method. That is about 22 percent lower error. Please remember this is simulated data, so we present it as proof of the method, not a guaranteed result. The right side shows independent benchmarks from McKinsey: AI forecasting can cut errors by 20 to 50 percent and lost sales by up to 65 percent, while AI-enabled planning can lower inventory by 20 to 30 percent. McKinsey also warns that value depends on execution, since only a small share of firms see savings above 20 percent. For our plant, the prototype already shows 10.1 lakh rupees of excess stock and a 13.3 lakh reorder plan, which is where the cash and service benefits would come from.`);
s.addChart(pres.charts.BAR,[{name:"MAPE %",labels:["Naive baseline","AI forecast (ours)"],values:[13.6,10.7]}],
 {x:0.4,y:1.2,w:4.2,h:3.0,barDir:"col",chartColors:[GRAY,TEAL],showTitle:true,title:"Forecast error, 12-week holdout (MAPE %)",titleFontSize:12,titleColor:NAVY,showValue:true,dataLabelFormatCode:"0.0",dataLabelPosition:"outEnd",dataLabelFontSize:12,dataLabelColor:NAVY,
  valAxisMinVal:0,valAxisMaxVal:16,valAxisLabelColor:GRAY,catAxisLabelColor:NAVY,catAxisLabelFontSize:11,valGridLine:{color:"E3E8EE",size:0.5},catGridLine:{style:"none"},showLegend:false,invertedColors:[GRAY]});
T(s,"Prototype result on simulated data: ~22% lower error than naive.",0.4,4.3,4.2,0.5,{fontSize:11,bold:true,color:TEAL});
T(s,"Independent benchmarks (McKinsey)",4.9,1.2,4.7,0.3,{fontSize:14,bold:true,color:TEAL});
[["20–50%","lower forecast errors with AI forecasting"],["up to 65%","fewer lost sales from unavailable products"],["20–30%","inventory reduction from AI-enabled planning"]].forEach((e,i)=>{const y=1.6+i*0.88;card(s,4.9,y,4.7,0.76,LIGHT);T(s,e[0],5.0,y,1.5,0.76,{fontSize:20,bold:true,color:ORG,valign:"middle"});T(s,e[1],6.55,y,2.95,0.76,{fontSize:11.5,valign:"middle"});});
T(s,"Caution: benchmarks are ranges from published studies, not guarantees; value depends on adoption and data quality.",4.9,4.3,4.7,0.6,{fontSize:10,italic:true,color:GRAY});

// 9 ---------------------------------------------------------------
s=slide("ROADMAP, RISKS & CONCLUSION","From prototype to production in three phases","Ojal","MBA/3046/11",
`I am Ojal, and I will close the presentation. Our roadmap has three phases. Phase one, zero to three months: pilot on one plant and one category using real ERP extracts. Phase two, three to nine months: move data to Microsoft Fabric, scale the forecast to all SKUs and integrate purchase order creation. Phase three, nine to eighteen months: deploy governed agents in Foundry that raise orders within approved limits. The main risks are poor data quality, planner adoption, integration effort and agent governance, and each has a mitigation on the slide. In conclusion, we followed the assignment framework from industry understanding to a working prototype: manufacturing is data-rich but decision-poor, inventory is a clear unmet problem, and a practical AI control tower, supported by Microsoft's latest agent and data platform, can turn data into cash and service. The references are listed below. Thank you; we welcome your questions.`);
[["Phase 1 · 0–3 mo","Pilot: one plant, one category, real ERP extracts",TEAL],["Phase 2 · 3–9 mo","Scale: Fabric data layer, all SKUs, PO integration",NAVY],["Phase 3 · 9–18 mo","Govern: Foundry agents raise orders within limits",ORG]].forEach((e,i)=>{const x=0.4+i*3.1;s.addShape(pres.shapes.RECTANGLE,{x,y:1.2,w:2.95,h:0.35,fill:{color:e[2]},line:{color:e[2]}});T(s,e[0],x+0.1,1.2,2.8,0.35,{color:WHITE,bold:true,fontSize:12,valign:"middle"});card(s,x,1.55,2.95,0.7,LIGHT);T(s,e[1],x+0.1,1.6,2.75,0.6,{fontSize:11,valign:"middle"});});
T(s,"Key risks → mitigation",0.4,2.4,4.5,0.28,{fontSize:13,bold:true,color:TEAL});
T(s,bl(["Poor data quality → validation rules, data owners","Planner distrust → explainable forecasts, human approval","Integration effort → start with CSV/SQL, then connectors","Agent errors → spend limits, audit trail"],{fontSize:10.5,paraSpaceAfter:3}),0.4,2.7,4.5,1.5);
T(s,"Conclusion",5.2,2.4,4.4,0.28,{fontSize:13,bold:true,color:TEAL});
T(s,"Manufacturing is data-rich but decision-poor. An AI control tower turns data into forecasts, alerts and orders, releasing working capital while protecting delivery.",5.2,2.7,4.4,1.5,{fontSize:11.5});
card(s,0.4,4.2,9.2,0.98,"F7F9FB","D5DDE6");
T(s,"References: Microsoft Foundry Blog, “What’s new in Foundry Agent Service at Ignite 2026” (devblogs.microsoft.com/foundry) · WWT, “Key Takeaways from Microsoft Ignite 2026” · InfoQ, “Microsoft Ignite 2026 recap” (Nov 2026) · Software Reviews, “Ignite 2026 – Data and Agentic AI” (status notes) · McKinsey, “Reinventing business planning with agentic AI”; “Harnessing the power of AI in distribution operations”; “Building smarter cars with smarter factories” · Prototype data is simulated.",0.5,4.25,9.0,0.9,{fontSize:9,color:GRAY,valign:"middle"});

pres.writeFile({fileName:"/mnt/user-data/outputs/Group6_AI_Smart_Manufacturing_SCM.pptx"}).then(()=>console.log("ok"));
