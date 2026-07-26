# AI Interview Simulator - Installation Guide

This guide provides instructions on how to install and run the AI Interview Simulator on a new system from the provided `.zip` file.

## Prerequisites

Before starting, ensure the new system has the following installed:
1. **Python 3.12** or newer (Available at [python.org](https://www.python.org/downloads/))
2. **Node.js v18** or newer (Available at [nodejs.org](https://nodejs.org/))

*Note: Make sure to check the box "Add to PATH" when installing both of these.*

## Installation Steps

1. **Transfer the Zip File**: Move the `ai_job_interview_sim.zip` file to the new computer using a USB drive, cloud storage (Google Drive/Dropbox), or a network transfer.
2. **Extract the Project**: Right-click the `.zip` file and select **Extract All...** to unzip it into a folder.
3. **Run the Setup Script**:
   - Open the newly extracted folder.
   - Double-click the `SETUP.bat` file.
   - This script will automatically:
     - Create a Python virtual environment.
     - Install all backend Python dependencies.
     - Create an `.env` file for you (if it doesn't exist) and open Notepad so you can add any necessary API keys.
     - Install all frontend Node.js packages.
     - Download any AI face tracking models required.
4. **Configure the Project**: When `SETUP.bat` opens the `.env` file in Notepad, enter your API keys and save the file, then press Enter in the terminal to continue.

## Running the App

Once `SETUP.bat` finishes successfully, you can start the application at any time by:
- Right-clicking on `START.ps1` and selecting **Run with PowerShell** 
- OR by simply executing `START.ps1` in your terminal.
