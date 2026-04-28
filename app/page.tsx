"use client";

import Image from "next/image";
import {
  BarChart3,
  Bell,
  Bot,
  CloudSun,
  FileText,
  HelpCircle,
  IndianRupee,
  Languages,
  Leaf,
  LogOut,
  MapPin,
  Menu,
  Plus,
  Settings,
  Sprout,
  TestTube2,
  UserRound
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { getRecommendation, type CropRecommendation, type SoilInput } from "@/lib/agri-engine";
import { useAgriStore } from "@/lib/store";

const initialSoil: SoilInput = {
  nitrogen: 82,
  phosphorus: 48,
  potassium: 52,
  ph: 6.7,
  temperature: 28,
  humidity: 78,
  rainfall: 145,
  location: "Nashik, Maharashtra"
};

const services = [
  { label: "Crop", icon: Sprout },
  { label: "Market", icon: IndianRupee },
  { label: "Fertilizer", icon: TestTube2 },
  { label: "Weather", icon: CloudSun }
];

const userActions = [
  { label: "Profile", icon: UserRound },
  { label: "My Farms", icon: MapPin },
  { label: "Add Farm", icon: Plus },
  { label: "Language", icon: Languages },
  { label: "Notifications", icon: Bell },
  { label: "Settings", icon: Settings },
  { label: "Help", icon: HelpCircle },
  { label: "Logout", icon: LogOut }
];

export default function Home() {
  const [soil, setSoil] = useState<SoilInput>(initialSoil);
  const [recommendation, setRecommendation] = useState<CropRecommendation>(() => getRecommendation(initialSoil));
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("Ask why a crop was suggested, when to fertilize, or how to read the market signal.");
  const { farms, language, setLanguage, saveFarmResult } = useAgriStore();

  const activeFarm = useMemo(() => farms[0], [farms]);

  function updateNumber(field: keyof SoilInput, value: string) {
    setSoil((current) => ({ ...current, [field]: Number(value) }));
  }

  function handleRecommend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = getRecommendation(soil);
    setRecommendation(next);
    saveFarmResult(soil, next);
  }

  function askAssistant() {
    const normalized = question.toLowerCase();
    if (normalized.includes("why")) {
      setAnswer(recommendation.explanation);
    } else if (normalized.includes("fertil")) {
      setAnswer(`${recommendation.fertilizer.primary}. Organic option: ${recommendation.fertilizer.organic}.`);
    } else if (normalized.includes("price") || normalized.includes("market")) {
      setAnswer(`${recommendation.market.predictedPrice}. ${recommendation.market.trend}.`);
    } else if (normalized.includes("water") || normalized.includes("irrigation") || normalized.includes("rain")) {
      setAnswer(`${recommendation.weather.irrigation} ${recommendation.weather.alert}`);
    } else {
      setAnswer(`For ${recommendation.crop}, focus on pH balance, timely nutrients, and checking mandi prices before harvest planning.`);
    }
  }

  return (
    <main className="app-shell">
      <nav className="topbar" aria-label="Primary navigation">
        <a className="brand" href="#home" aria-label="AgriSmart home">
          <span className="brand-mark">
            <Leaf size={22} aria-hidden="true" />
          </span>
          <span>AgriSmart</span>
        </a>
        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#services">Services</a>
          <a href="#reports">Reports</a>
          <a href="#chatbot">Chatbot</a>
          <a href="#schemes">Govt Schemes</a>
        </div>
        <button className="icon-button" type="button" aria-label="Open menu" title="Open menu">
          <Menu size={22} />
        </button>
      </nav>

      <section className="hero-band" id="home">
        <Image
          src="/farm-dashboard.png"
          alt="Farmer using a smartphone in a crop field"
          fill
          sizes="100vw"
          priority
          className="hero-image"
        />
        <div className="hero-overlay" />
        <div className="hero-content">
          <p className="eyebrow">Soil to profit guidance</p>
          <h1>AgriSmart</h1>
          <p>Enter soil conditions to get a crop recommendation, earning signal, fertilizer plan, and weather advisory.</p>
          <div className="hero-actions" aria-label="Quick services">
            {services.map(({ label, icon: Icon }) => (
              <a key={label} href="#services" className="service-chip">
                <Icon size={18} aria-hidden="true" />
                {label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="workspace">
        <aside className="side-panel" aria-label="User panel">
          <div>
            <p className="panel-label">User Panel</p>
            <h2>{activeFarm.name}</h2>
            <p className="muted">{activeFarm.location}</p>
          </div>
          <label className="language-select">
            <Languages size={18} aria-hidden="true" />
            <select value={language} onChange={(event) => setLanguage(event.target.value)}>
              <option>English</option>
              <option>हिन्दी</option>
              <option>मराठी</option>
              <option>தமிழ்</option>
              <option>తెలుగు</option>
            </select>
          </label>
          <div className="user-actions">
            {userActions.map(({ label, icon: Icon }) => (
              <button key={label} className="panel-action" type="button">
                <Icon size={18} aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </aside>

        <div className="main-grid" id="services">
          <section className="input-panel" aria-labelledby="soil-title">
            <div className="section-heading">
              <p className="panel-label">Crop Recommendation</p>
              <h2 id="soil-title">Soil data</h2>
            </div>
            <form className="soil-form" onSubmit={handleRecommend}>
              <label>
                Nitrogen (N)
                <input type="number" value={soil.nitrogen} onChange={(event) => updateNumber("nitrogen", event.target.value)} />
              </label>
              <label>
                Phosphorus (P)
                <input type="number" value={soil.phosphorus} onChange={(event) => updateNumber("phosphorus", event.target.value)} />
              </label>
              <label>
                Potassium (K)
                <input type="number" value={soil.potassium} onChange={(event) => updateNumber("potassium", event.target.value)} />
              </label>
              <label>
                pH
                <input type="number" step="0.1" value={soil.ph} onChange={(event) => updateNumber("ph", event.target.value)} />
              </label>
              <label>
                Temperature (C)
                <input type="number" value={soil.temperature} onChange={(event) => updateNumber("temperature", event.target.value)} />
              </label>
              <label>
                Humidity (%)
                <input type="number" value={soil.humidity} onChange={(event) => updateNumber("humidity", event.target.value)} />
              </label>
              <label>
                Rainfall (mm)
                <input type="number" value={soil.rainfall} onChange={(event) => updateNumber("rainfall", event.target.value)} />
              </label>
              <label className="wide-field">
                Location
                <input value={soil.location} onChange={(event) => setSoil((current) => ({ ...current, location: event.target.value }))} />
              </label>
              <button className="primary-button wide-field" type="submit">
                <Sprout size={20} aria-hidden="true" />
                Get recommendation
              </button>
            </form>
          </section>

          <section className="result-panel" aria-labelledby="result-title">
            <div className="section-heading">
              <p className="panel-label">Best match</p>
              <h2 id="result-title">{recommendation.crop}</h2>
            </div>
            <div className="result-hero">
              <div>
                <span className="score">{recommendation.confidence}%</span>
                <p>Confidence score</p>
              </div>
              <div>
                <span className="score">{recommendation.yieldEstimate}</span>
                <p>Yield estimate</p>
              </div>
            </div>
            <p className="explanation">{recommendation.explanation}</p>
            <div className={`profit ${recommendation.profitability.toLowerCase()}`}>
              Profitability: {recommendation.profitability}
            </div>
            <div className="alternatives">
              {recommendation.alternatives.map((item) => (
                <article key={item.crop} className="mini-card">
                  <strong>{item.crop}</strong>
                  <span>{item.score}% fit</span>
                  <p>{item.reason}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="insight-strip" aria-label="Advisory insights">
            <article className="insight-card">
              <IndianRupee size={22} aria-hidden="true" />
              <h3>Market</h3>
              <strong>{recommendation.market.predictedPrice}</strong>
              <p>{recommendation.market.trend}</p>
              <small>{recommendation.market.mandi}</small>
            </article>
            <article className="insight-card">
              <TestTube2 size={22} aria-hidden="true" />
              <h3>Fertilizer</h3>
              <strong>{recommendation.fertilizer.primary}</strong>
              <p>{recommendation.fertilizer.timing}</p>
              <small>{recommendation.fertilizer.organic}</small>
            </article>
            <article className="insight-card">
              <CloudSun size={22} aria-hidden="true" />
              <h3>Weather</h3>
              <strong>{recommendation.weather.forecast}</strong>
              <p>{recommendation.weather.alert}</p>
              <small>{recommendation.weather.irrigation}</small>
            </article>
          </section>

          <section className="report-panel" id="reports" aria-labelledby="reports-title">
            <div className="section-heading">
              <p className="panel-label">Reports & Insights</p>
              <h2 id="reports-title">Farm record</h2>
            </div>
            <div className="report-grid">
              <div>
                <span>Soil health</span>
                <strong>pH {soil.ph} | NPK {soil.nitrogen}-{soil.phosphorus}-{soil.potassium}</strong>
              </div>
              <div>
                <span>Crop history</span>
                <strong>{activeFarm.recommendation?.crop ?? recommendation.crop}</strong>
              </div>
              <div>
                <span>Profit signal</span>
                <strong>{recommendation.profitability}</strong>
              </div>
            </div>
            <button className="secondary-button" type="button">
              <FileText size={19} aria-hidden="true" />
              Download PDF report
            </button>
          </section>

          <section className="chat-panel" id="chatbot" aria-labelledby="chat-title">
            <div className="section-heading">
              <p className="panel-label">Chatbot Assistant</p>
              <h2 id="chat-title">Ask AgriSmart</h2>
            </div>
            <div className="assistant-answer">
              <Bot size={22} aria-hidden="true" />
              <p>{answer}</p>
            </div>
            <div className="chat-row">
              <input
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask about price, fertilizer, rain..."
                aria-label="Ask the chatbot"
              />
              <button className="primary-button icon-only" type="button" onClick={askAssistant} aria-label="Send question" title="Send">
                <BarChart3 size={20} aria-hidden="true" />
              </button>
            </div>
          </section>

          <section className="scheme-band" id="schemes">
            <div>
              <p className="panel-label">Government Schemes</p>
              <h2>Subsidy and loan reminders</h2>
              <p className="muted">Track relevant schemes by crop, district, land size, and season as the data service is connected.</p>
            </div>
            <button className="secondary-button" type="button">
              <Bell size={19} aria-hidden="true" />
              Notify me
            </button>
          </section>
        </div>
      </section>
    </main>
  );
}
