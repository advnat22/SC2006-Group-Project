# sc2006-grp-proj :weary:
![version](https://img.shields.io/badge/i_hate_diagrams-blue)

### Description :bookmark_tabs:
Our app allows users to compare the most up-to-date [data](https://api-production.data.gov.sg/v2/public/api/collections/457/metadata) on schools across Singapore. Users can login and save their school preferences for later reference. 

It can compare up to 3 schools at a time, and displays data such as:
- Subject or Courses Offered
- Electives Offered
- CCAs Offered
- MRT and Bus stations 
- School Contact Info

## :gear: Getting Started

### Setting up github
1. Make sure [`git`](https://git-scm.com/) is installed
2. Setup global login configuration with
```bash
git config --global --edit
```

### :one: Clone the repository
```bash
git clone https://github.com/DuenoHfao/sc2006-grp-proj.git
```

### :two: Navigate into the folder
```bash
cd sc2006-grp-proj
```
### :three: Make changes
Edit or create any file

### :four: Commit and push changes

```bash
git add .
git commit -m "<your commit message>"
git push origin <branch-name>
```
> [!CAUTION] 
> Make sure you are on the correct branch

### :package: Branching (Optional)
To create a new branch:
```bash
git checkout -b feature-branch
```
Push it to GitHub:
```bash
git push origin feature-branch
```

Then open a Pull Request on GitHub to merge your branch into main.

---

### Reference commands :herb:
| Action | Command |
|--------|----------|
| Check status | git status |
| Add all changes | git add . |
| Commit | git commit -m "message" |
| Push | git push origin feature-branch |
| Pull latest changes | git pull |
| Switch branches | git checkout branch-name |

## Project dependencies
The necessary softwares or files to run the code
1. [Docker Engine](https://www.docker.com/get-started/)
2. A [.env](example.env) file
3. A [keycloak.conf](/conf/keycloak.conf) file

### Secrets :lock:
If you have a `secrets.zip` file, extract it to base directory.
> [!CAUTION]
> DO NOT COMMIT ANY SECRETS TO GITHUB!

## To run the project

Go to the root directory that the repository is situated in:
```bash
cd path/to/the/repo
```

Then, copy the example.env file to clone an env file:
```bash
cp example.env .env
```

Finally, simply run Docker Compose:
```powershell
docker compose up -d --build
```

### Accessing the App

To access the application, visit the following link in your browser:

```bash
http://localhost:3000
```
 

### Dependencies
- [Docker Engine](https://www.docker.com/get-started/)
- [Node.js 20+](https://nodejs.org/en) (for local development)


## Architecture

```
React Frontend (Port 3000)
         ↓
Node.js Backend (Port 8080)
         ↓
    PostgreSQL DB (Port 5432)
         ↓
    Keycloak Auth (Port 8081)
```

## API Overview

The backend provides RESTful APIs for:
- 🏫 **School Search & Filters** - Search schools with advanced filtering
- 👤 **Authentication** - User registration and login via Keycloak
- 💾 **Saved Schools** - Bookmark favorite schools
- 📝 **Notes** - Add notes to schools