import requests
import json

base_url = "http://localhost:8000/api/jobs"

payload = {
    "role_description": "Junior AI Prompt Engineer",
    "must_have_skills": "Prompt Engineering, LLMs, Python, Creativity",
    "nice_to_have_skills": "NextJS, Langchain"
}

print("Creating new demo job...")
try:
    resp = requests.post(base_url, json=payload)
    if resp.status_code == 200:
        data = resp.json()
        job_id = data['job_id']
        print(f"Success! Job created.")
        print(f"Frontend URL: http://localhost:3000/apply/{job_id}")
    else:
        print(f"Failed to create job: {resp.text}")
except Exception as e:
    print(f"Error: {e}")
