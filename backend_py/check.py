import os
from dotenv import load_dotenv
from .core import deployment_report

load_dotenv()
report=deployment_report(os.environ)
print('Ohmies Python deployment configuration: '+report['mode'])
for key,ok in report['checks'].items():
    print(('PASS ' if ok else 'NOT CONFIGURED ')+key)
print('Settings check only: provider reachability, disk mounts and backups still require verification. No secret values printed.')
raise SystemExit(0 if report['ready'] else 1)
