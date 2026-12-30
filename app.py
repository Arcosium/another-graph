from pathlib import Path

from starlette.applications import Starlette
from starlette.staticfiles import StaticFiles

app = Starlette()
app.mount("/", StaticFiles(directory=Path(__file__).with_name("public"), html=True))
