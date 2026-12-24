import base64, pathlib
_ICON=pathlib.Path(__file__).resolve().parent.parent/'icon'
def datauri(path): return 'data:image/png;base64,'+base64.b64encode(pathlib.Path(path).read_bytes()).decode()
ICON32=datauri(str(_ICON/'icon_32.png'))
ICON64=datauri(str(_ICON/'icon_64.png'))
ICON180=datauri(str(_ICON/'icon_180.png'))
ICON192=datauri(str(_ICON/'icon_192.png'))
