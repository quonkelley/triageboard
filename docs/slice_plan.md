Below is a **1-day “vertical slice” implementation blueprint** you can paste into a fresh repo and start filling in. It’s intentionally narrow, with clean seams (auth, incidents, api client, protected routes) so it “looks and feels” like real work shipped under pressure—without accidental over-engineering.

Repo layout
-----------

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   farm-incident-triage/    backend/      Dockerfile      requirements.txt      app/        main.py        db.py        core/          config.py          security.py        routes/          auth.py          incidents.py        schemas/          auth.py          incidents.py    frontend/      Dockerfile      package.json      vite.config.ts      src/        main.tsx        App.tsx        api/          client.ts          auth.ts          incidents.ts        pages/          Login.tsx          Incidents.tsx          CreateIncident.tsx        components/          ProtectedRoute.tsx    docker-compose.yml    .env.example    README.md   `

docker-compose.yml (local runnable)
-----------------------------------

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   services:    mongo:      image: mongo:7      ports: ["27017:27017"]      volumes: [mongo_data:/data/db]    backend:      build: ./backend      env_file: ./.env      depends_on: [mongo]      ports: ["8000:8000"]    frontend:      build: ./frontend      env_file: ./.env      depends_on: [backend]      ports: ["5173:5173"]  volumes:    mongo_data:   `

.env.example

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   MONGO_URI=mongodb://mongo:27017  MONGO_DB=incident_triage  JWT_SECRET=dev_secret_change_me  JWT_EXPIRE_MINUTES=240  VITE_API_BASE_URL=http://localhost:8000   `

Backend (FastAPI + Motor + JWT)
-------------------------------

### backend/requirements.txt

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   fastapi==0.115.0  uvicorn[standard]==0.30.6  motor==3.6.0  pydantic==2.8.2  pydantic-settings==2.4.0  python-jose[cryptography]==3.3.0  passlib[bcrypt]==1.7.4  pytest==8.3.2  httpx==0.27.2   `

### backend/Dockerfile

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   FROM python:3.12-slim  WORKDIR /app  COPY requirements.txt .  RUN pip install --no-cache-dir -r requirements.txt  COPY app ./app  EXPOSE 8000  CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]   `

### backend/app/core/config.py

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   from pydantic_settings import BaseSettings  class Settings(BaseSettings):      MONGO_URI: str = "mongodb://mongo:27017"      MONGO_DB: str = "incident_triage"      JWT_SECRET: str = "dev_secret_change_me"      JWT_EXPIRE_MINUTES: int = 240  settings = Settings()   `

### backend/app/db.py

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   from motor.motor_asyncio import AsyncIOMotorClient  from .core.config import settings  _client: AsyncIOMotorClient | None = None  def get_client() -> AsyncIOMotorClient:      global _client      if _client is None:          _client = AsyncIOMotorClient(settings.MONGO_URI)      return _client  def get_db():      return get_client()[settings.MONGO_DB]   `

### backend/app/core/security.py

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   from datetime import datetime, timedelta, timezone  from jose import jwt, JWTError  from passlib.context import CryptContext  from fastapi import HTTPException, status  from .config import settings  pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")  ALGORITHM = "HS256"  # Demo users (hardcoded for 1-day build)  DEMO_USERS = {      "analyst@demo.com": {          "email": "analyst@demo.com",          "password_hash": pwd_context.hash("password123"),      },      "oncall@demo.com": {          "email": "oncall@demo.com",          "password_hash": pwd_context.hash("password123"),      },  }  def verify_password(plain: str, hashed: str) -> bool:      return pwd_context.verify(plain, hashed)  def authenticate_user(email: str, password: str):      user = DEMO_USERS.get(email)      if not user or not verify_password(password, user["password_hash"]):          return None      return {"email": user["email"]}  def create_access_token(subject: str) -> str:      now = datetime.now(timezone.utc)      exp = now + timedelta(minutes=settings.JWT_EXPIRE_MINUTES)      payload = {"sub": subject, "iat": int(now.timestamp()), "exp": int(exp.timestamp())}      return jwt.encode(payload, settings.JWT_SECRET, algorithm=ALGORITHM)  def decode_token(token: str) -> str:      try:          payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[ALGORITHM])          return payload["sub"]      except JWTError:          raise HTTPException(              status_code=status.HTTP_401_UNAUTHORIZED,              detail="Invalid token",          )   `

### backend/app/schemas/auth.py

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   from pydantic import BaseModel, EmailStr  class LoginRequest(BaseModel):      email: EmailStr      password: str  class LoginResponse(BaseModel):      access_token: str      token_type: str = "bearer"   `

### backend/app/schemas/incidents.py

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   from datetime import datetime  from pydantic import BaseModel, Field  from typing import Literal  IncidentStatus = Literal["open", "in_progress", "resolved"]  class IncidentCreate(BaseModel):      title: str = Field(min_length=3, max_length=120)      severity: int = Field(ge=1, le=5)  class IncidentOut(BaseModel):      id: str      title: str      severity: int      status: IncidentStatus      created_at: datetime  class IncidentPatch(BaseModel):      status: IncidentStatus   `

### backend/app/routes/auth.py

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   from fastapi import APIRouter, HTTPException, status  from ..schemas.auth import LoginRequest, LoginResponse  from ..core.security import authenticate_user, create_access_token  router = APIRouter(prefix="/auth", tags=["auth"])  @router.post("/login", response_model=LoginResponse)  async def login(body: LoginRequest):      user = authenticate_user(body.email, body.password)      if not user:          raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Bad credentials")      token = create_access_token(user["email"])      return LoginResponse(access_token=token)   `

### backend/app/routes/incidents.py

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   from datetime import datetime, timezone  from fastapi import APIRouter, Depends, HTTPException, status  from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials  from bson import ObjectId  from ..db import get_db  from ..schemas.incidents import IncidentCreate, IncidentOut, IncidentPatch  from ..core.security import decode_token  router = APIRouter(prefix="/incidents", tags=["incidents"])  bearer = HTTPBearer()  def _require_user(creds: HTTPAuthorizationCredentials = Depends(bearer)) -> str:      return decode_token(creds.credentials)  @router.post("", response_model=IncidentOut, status_code=201)  async def create_incident(body: IncidentCreate, user: str = Depends(_require_user)):      db = get_db()      doc = {          "title": body.title,          "severity": body.severity,          "status": "open",          "created_at": datetime.now(timezone.utc),      }      res = await db.incidents.insert_one(doc)      return IncidentOut(id=str(res.inserted_id), **doc)  @router.get("", response_model=list[IncidentOut])  async def list_incidents(user: str = Depends(_require_user), status_filter: str | None = None):      db = get_db()      query = {"status": status_filter} if status_filter else {}      cursor = db.incidents.find(query).sort("created_at", -1).limit(200)      out: list[IncidentOut] = []      async for doc in cursor:          out.append(IncidentOut(              id=str(doc["_id"]),              title=doc["title"],              severity=doc["severity"],              status=doc["status"],              created_at=doc["created_at"],          ))      return out  @router.patch("/{incident_id}", response_model=IncidentOut)  async def patch_incident(incident_id: str, body: IncidentPatch, user: str = Depends(_require_user)):      db = get_db()      if not ObjectId.is_valid(incident_id):          raise HTTPException(status_code=400, detail="Invalid id")      _id = ObjectId(incident_id)      doc = await db.incidents.find_one({"_id": _id})      if not doc:          raise HTTPException(status_code=404, detail="Not found")      await db.incidents.update_one({"_id": _id}, {"$set": {"status": body.status}})      doc["status"] = body.status      return IncidentOut(          id=str(doc["_id"]),          title=doc["title"],          severity=doc["severity"],          status=doc["status"],          created_at=doc["created_at"],      )   `

### backend/app/main.py

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   from fastapi import FastAPI  from fastapi.middleware.cors import CORSMiddleware  from .db import get_db  from .routes.auth import router as auth_router  from .routes.incidents import router as incidents_router  app = FastAPI(title="Incident Triage Dashboard API")  app.add_middleware(      CORSMiddleware,      allow_origins=["*"],  # ok for demo; tighten later      allow_credentials=True,      allow_methods=["*"],      allow_headers=["*"],  )  @app.on_event("startup")  async def startup():      db = get_db()      await db.incidents.create_index("status")  app.include_router(auth_router)  app.include_router(incidents_router)  @app.get("/health")  async def health():      return {"ok": True}   `

### Minimal backend test (happy path)

backend/app/tests/test\_incidents.py

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   import pytest  from httpx import AsyncClient  from app.main import app  @pytest.mark.anyio  async def test_create_incident_requires_auth():      async with AsyncClient(app=app, base_url="http://test") as ac:          r = await ac.post("/incidents", json={"title": "DB down", "severity": 5})          assert r.status_code in (401, 403)   `

Frontend (React + Vite + protected routes)
------------------------------------------

### frontend/Dockerfile

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   FROM node:20-alpine  WORKDIR /app  COPY package.json package-lock.json* ./  RUN npm ci || npm i  COPY . .  EXPOSE 5173  CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]   `

### frontend/src/api/client.ts

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML``   const baseURL = import.meta.env.VITE_API_BASE_URL;  export function getToken() {    return localStorage.getItem("token");  }  export async function api(path: string, opts: RequestInit = {}): Promise {    const headers = new Headers(opts.headers || {});    headers.set("Content-Type", "application/json");    const token = getToken();    if (token) headers.set("Authorization", `Bearer ${token}`);    const res = await fetch(`${baseURL}${path}`, { ...opts, headers });    if (!res.ok) {      const msg = await res.text();      throw new Error(msg || `HTTP ${res.status}`);    }    return res.json() as Promise;  }   ``

### frontend/src/api/auth.ts

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   import { api } from "./client";  export async function login(email: string, password: string) {    const data = await api<{ access_token: string }>("/auth/login", {      method: "POST",      body: JSON.stringify({ email, password }),    });    localStorage.setItem("token", data.access_token);  }  export function logout() {    localStorage.removeItem("token");  }   `

### frontend/src/api/incidents.ts

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML``   import { api } from "./client";  export type Incident = {    id: string;    title: string;    severity: number;    status: "open" | "in_progress" | "resolved";    created_at: string;  };  export function listIncidents(status?: string) {    const q = status ? `?status_filter=${encodeURIComponent(status)}` : "";    return api(`/incidents${q}`);  }  export function createIncident(title: string, severity: number) {    return api("/incidents", {      method: "POST",      body: JSON.stringify({ title, severity }),    });  }  export function patchIncident(id: string, status: Incident["status"]) {    return api(`/incidents/${id}`, {      method: "PATCH",      body: JSON.stringify({ status }),    });  }   ``

### frontend/src/components/ProtectedRoute.tsx

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   import { Navigate } from "react-router-dom";  export default function ProtectedRoute({ children }: { children: JSX.Element }) {    const token = localStorage.getItem("token");    if (!token) return ;    return children;  }   `

### Pages (simple, boring-on-purpose)

*   Login.tsx: form -> login() -> navigate to /incidents
    
*   Incidents.tsx: table + optional status filter + “set status” dropdown
    
*   CreateIncident.tsx: title + severity -> create -> navigate back
    

If you want, I’ll paste these three files too—but the API wiring above is the “hard part” under time pressure.

README.md (hiring-manager filter)
---------------------------------

Include, verbatim-style:

1.  **Problem solved**: “triage incidents quickly: create, list, update status.”
    
2.  **Why FARM**: async FastAPI + Mongo flexibility + React UI + Docker dev UX.
    
3.  **Time tradeoffs**: hardcoded demo users, no refresh tokens, minimal validation, no assignment/tags/comments, simple UI.
    
4.  **Next**: role-based access, audit log, pagination, better error UX, tests, CI, seed script.
    

Also add a **Manual Smoke Test** section:

*   Login with oncall@demo.com / password123
    
*   Create incident “API latency spike”, severity 3
    
*   Verify appears in list
    
*   Change status to in\_progress, then resolved
    
*   (Optional) filter by status
    

What I’d do first in the 24-hour window
---------------------------------------

1.  Get docker-compose up green (health + mongo connection)
    
2.  Ship the 4 endpoints + auth guard
    
3.  Ship React happy-path (login → list → create → update status)
    
4.  Write README + smoke test + one minimal backend test
    

If you want me to, I can paste the **three React pages + router setup** next in the same style (copy/paste-ready).