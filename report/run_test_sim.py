import requests
import time

BASE_URL = "http://localhost:8000/api/interview"

def run_simulation():
    print("====================================")
    print("  AI INTERVIEW SIMULATION STARTING  ")
    print("====================================\n")
    
    # Check health
    try:
        requests.get("http://localhost:8000/health")
    except Exception:
        print("Backend server is not running or accessible. Exiting.")
        return
        
    print("[1] Starting the interview session...")
    payload = {
        "candidate_id": "test_candidate",
        "job_description": "We are looking for a Mid-level React Developer who can work with scalable UI components.",
        "candidate_name": "Alex"
    }
    
    response = requests.post(f"{BASE_URL}/start", json=payload)
    if response.status_code != 200:
        print("Failed to start session:", response.text)
        return
        
    data = response.json()
    session_id = data.get("session_id")
    print(f"Session ID: {session_id}")
    print(f"\n[AI Interviewer]: {data.get('ai_greeting')}")
    
    answers = [
        "Hi, thanks for having me! I am a React Developer with 4 years of experience building modern user interfaces.",
        "I usually use standard state management like Redux or Context API, depending on the scale.",
        "Actually, let's wrap this up. INTERVIEW_COMPLETE"
    ]
    
    print("\n[2] Executing automated chat simulation...\n")
    
    for i, answer in enumerate(answers, 1):
        print(f"[Candidate]: {answer}")
        
        reply_payload = {"session_id": session_id, "candidate_message": answer}
        
        resp = requests.post(f"{BASE_URL}/chat", json=reply_payload)
        
        if resp.status_code != 200:
            print("Error during chat:", resp.text)
            break
            
        chat_data = resp.json()
        print(f"\n[AI Interviewer]: {chat_data.get('ai_response')}")
        
        if chat_data.get("is_finished"):
            print("\n*** INTERVIEW FINISHED OVERRIDE SIGNAL DETECTED ***")
            break
            
        time.sleep(1) # Optional pause for realism
        
    print("\n[3] Generating final evaluation and score...")
    score_resp = requests.get(f"{BASE_URL}/score/{session_id}")
    
    if score_resp.status_code == 200:
        print("\n--- FINAL SCORECARD ---")
        import json
        print(json.dumps(score_resp.json(), indent=2))
        print("-----------------------")
    else:
        print("Failed to retrieve score:", score_resp.text)
        
    print("\nSimulation completed successfully!")

if __name__ == '__main__':
    run_simulation()
