import os
from dotenv import load_dotenv
import uvicorn

load_dotenv()
uvicorn.run('backend_py.server:app',host='0.0.0.0',port=int(os.environ.get('PORT','4173')),proxy_headers=False,access_log=False)
