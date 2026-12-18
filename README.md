# AI-Powered Smart Manufacturing – Intelligent Inventory & Supply Chain System
Group 6 · Digital Transformation Project (MBA)

## Run
```bash
pip install -r requirements.txt
python generate_data.py        # optional: regenerates simulated CSVs in /data
streamlit run app.py
```
Open http://localhost:8501.

## AI assistant (optional Gemini)
Set `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`, default `gemini-2.5-flash`) or paste the key in the assistant tab.
Without a key the assistant uses an offline rule engine over the same data.

## Modules
Dashboard KPIs · AI forecast (Ridge autoregression + seasonality, backtested vs naive) · shortage/overstock alerts ·
reorder recommendations (reorder point, safety stock, order-up-to) · supplier scorecard · AI assistant.

## Data
All data is **simulated** (seeded) – 24 SKUs, 8 suppliers, 102 weeks of demand, 287 historical POs. See `generate_data.py`.
