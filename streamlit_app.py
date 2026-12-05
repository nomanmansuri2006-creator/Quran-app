"""Streamlit entrypoint for Noor — Quran reader."""

from __future__ import annotations

import base64
from pathlib import Path

import streamlit as st

ROOT = Path(__file__).resolve().parent

st.set_page_config(
    page_title="Noor — Quran reader",
    page_icon="📖",
    layout="wide",
    initial_sidebar_state="collapsed",
)


@st.cache_data(show_spinner=False)
def build_app_html() -> str:
    """Assemble a self-contained HTML bundle for Streamlit's component iframe."""
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "styles.css").read_text(encoding="utf-8")
    js = (ROOT / "app.js").read_text(encoding="utf-8")
    quran_json = (ROOT / "indopak-nastaleeq.json").read_text(encoding="utf-8").strip()
    font_b64 = base64.b64encode((ROOT / "fonts" / "font.ttf").read_bytes()).decode("ascii")

    css = css.replace(
        'url("./fonts/font.ttf")',
        f'url("data:font/ttf;base64,{font_b64}")',
    )

    safe_json = quran_json.replace("</script>", "<\\/script>")
    safe_js = js.replace("</script>", "<\\/script>")

    html = html.replace('<link rel="stylesheet" href="styles.css">', f"<style>{css}</style>")
    html = html.replace('<script src="app.js" defer></script>', "")
    html = html.replace(
        "</body>",
        f"<script>window.__NOOR_QURAN_DATA__ = {safe_json};</script>\n<script>{safe_js}</script>\n</body>",
    )
    return html


st.markdown(
    """
    <style>
      #MainMenu, header[data-testid="stHeader"], footer, [data-testid="stToolbar"], [data-testid="stDecoration"] {
        display: none !important;
      }
      .stApp, [data-testid="stAppViewContainer"], [data-testid="stMain"] {
        margin: 0 !important;
        padding: 0 !important;
        overflow: hidden !important;
      }
      [data-testid="stMainBlockContainer"], .block-container {
        max-width: 100% !important;
        padding: 0 !important;
        margin: 0 !important;
      }
      [data-testid="stVerticalBlock"] {
        gap: 0 !important;
      }
      iframe {
        width: 100vw !important;
        height: 100dvh !important;
        border: 0 !important;
        display: block !important;
      }
    </style>
    """,
    unsafe_allow_html=True,
)

app_html = build_app_html()
if hasattr(st, "iframe"):
    st.iframe(app_html, width="stretch", height=900)
else:
    import streamlit.components.v1 as components

    components.html(app_html, height=900, scrolling=True)
