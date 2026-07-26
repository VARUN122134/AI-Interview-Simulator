import subprocess
import time
import sys
import run_test_sim

print("Starting API Server...")
proc = subprocess.Popen([sys.executable, "-m", "uvicorn", "main:app", "--port", "8000"], cwd="backend")

print("Waiting for server to initialize...")
import requests
for _ in range(20):
    try:
        if requests.get("http://localhost:8000/health").status_code == 200:
            break
    except:
        time.sleep(1)
else:
    print("Failed to start server within 20 seconds.")

try:
    run_test_sim.run_simulation()
finally:
    print("Terminating server...")
    proc.terminate()
