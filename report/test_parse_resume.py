import requests
import io

url = "http://localhost:8000/api/parse_resume"

print("Testing /api/parse_resume endpoint...")

with open("mock_resume.pdf", "rb") as f:
    files = {"file": ("mock_resume.pdf", f, "application/pdf")}
    try:
        response = requests.post(url, files=files)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
    except requests.exceptions.RequestException as e:
        print(f"Request failed: {e}")
