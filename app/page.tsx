"use client";

import { useState } from "react";
import Image from "next/image";

const QUIZ_URL = "https://quiz-project-three-xi.vercel.app";

type Personality = "bold" | "sweet" | "health" | "indulgent";

interface Answer {
  text: string;
  personality: Personality;
}

interface Question {
  question: string;
  answers: Answer[];
}

interface PersonalityResult {
  name: string;
  coffee: string;
  tagline: string;
  image: string;
}

const questions: Question[] = [
  {
    question: "Pick a weekend activity",
    answers: [
      { text: "Skydiving or rock climbing", personality: "bold" },
      { text: "Brunch with friends at a cute cafe", personality: "sweet" },
      { text: "Morning yoga and a farmers market", personality: "health" },
      { text: "Movie marathon with fancy snacks", personality: "indulgent" },
    ],
  },
  {
    question: "Which Netflix show are you binging?",
    answers: [
      { text: "An intense thriller or action series", personality: "bold" },
      { text: "A feel-good rom-com or baking show", personality: "sweet" },
      { text: "A nature documentary or wellness series", personality: "health" },
      { text: "A decadent food travel show", personality: "indulgent" },
    ],
  },
  {
    question: "Pick a vacation vibe",
    answers: [
      { text: "Adventure trip - hiking, surfing, exploring", personality: "bold" },
      { text: "Cozy European town with bakeries and bookshops", personality: "sweet" },
      { text: "Wellness retreat with meditation and clean eating", personality: "health" },
      { text: "All-inclusive resort with room service", personality: "indulgent" },
    ],
  },
  {
    question: "It's 3pm and you need a snack. You grab:",
    answers: [
      { text: "Nothing - you power through", personality: "bold" },
      { text: "Something sweet - cookies or candy", personality: "sweet" },
      { text: "Fruit or a protein bar", personality: "health" },
      { text: "Whatever looks most delicious, calories don't exist", personality: "indulgent" },
    ],
  },
  {
    question: "Pick a superpower",
    answers: [
      { text: "Super strength", personality: "bold" },
      { text: "Making anyone smile", personality: "sweet" },
      { text: "Perfect health forever", personality: "health" },
      { text: "Unlimited money", personality: "indulgent" },
    ],
  },
];

const personalities: Record<Personality, PersonalityResult> = {
  bold: {
    name: "Bold Adventurer",
    coffee: "Double Espresso",
    tagline: "You live for intensity",
    image: "/espresso.jpg",
  },
  sweet: {
    name: "Sweet Enthusiast",
    coffee: "Caramel Latte",
    tagline: "Life's too short for bitter",
    image: "/caramel-latte.jpg",
  },
  health: {
    name: "Health Nut",
    coffee: "Oat Milk Americano",
    tagline: "Wellness in every sip",
    image: "/americano.jpg",
  },
  indulgent: {
    name: "Indulgent Treat",
    coffee: "Mocha with Whip",
    tagline: "Coffee is dessert",
    image: "/mocha.jpg",
  },
};

type Screen = "start" | "quiz" | "results";

export default function Home() {
  const [screen, setScreen] = useState<Screen>("start");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [scores, setScores] = useState<Record<Personality, number>>({
    bold: 0,
    sweet: 0,
    health: 0,
    indulgent: 0,
  });
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState("");
  const [emailSubmitted, setEmailSubmitted] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setEmailLoading(true);
    try {
      const { primary } = getResults();
      const result = personalities[primary];

      const response = await fetch('/api/save-result', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          personality: result.name,
          coffee: result.coffee,
        }),
      });

      if (response.ok) {
        setEmailSubmitted(true);
      }
    } catch (error) {
      console.error('Failed to save:', error);
    } finally {
      setEmailLoading(false);
    }
  };

  const getShareText = (personalityName: string) => {
    return `I'm a ${personalityName}! Take the Coffee Personality Quiz to find your perfect brew.`;
  };

  const shareToTwitter = (personalityName: string) => {
    const text = encodeURIComponent(getShareText(personalityName));
    const url = encodeURIComponent(QUIZ_URL);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, "_blank");
  };

  const shareToFacebook = () => {
    const url = encodeURIComponent(QUIZ_URL);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, "_blank");
  };

  const copyLink = () => {
    navigator.clipboard.writeText(QUIZ_URL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStart = () => {
    setScreen("quiz");
    setCurrentQuestion(0);
    setScores({ bold: 0, sweet: 0, health: 0, indulgent: 0 });
    setEmail("");
    setEmailSubmitted(false);
    setEmailLoading(false);
  };

  const handleAnswer = (personality: Personality) => {
    const newScores = { ...scores, [personality]: scores[personality] + 1 };
    setScores(newScores);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setScreen("results");
    }
  };

  const getResults = () => {
    const sorted = Object.entries(scores).sort(([, a], [, b]) => b - a);
    const primary = sorted[0][0] as Personality;
    const secondary = sorted[1][0] as Personality;
    return { primary, secondary };
  };

  if (screen === "start") {
    return (
      <div className="quiz-container" style={{ paddingTop: "4rem" }}>
        <div className="quiz-card" style={{ textAlign: "center" }}>
          <h1 style={{ fontSize: "2rem", marginBottom: "1rem" }}>
            Discover Your Coffee Personality
          </h1>
          <p style={{ color: "var(--text-muted)", marginBottom: "2rem", fontSize: "1.125rem" }}>
            Answer 5 quick questions and find your perfect Basecamp brew.
          </p>
          <button className="start-button" onClick={handleStart}>
            Start the Quiz
          </button>
        </div>
      </div>
    );
  }

  if (screen === "quiz") {
    const question = questions[currentQuestion];
    const progress = ((currentQuestion + 1) / questions.length) * 100;

    return (
      <div className="quiz-container" style={{ paddingTop: "4rem" }}>
        <div className="quiz-card">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <p style={{ color: "var(--text-muted)", marginBottom: "0.5rem", fontSize: "0.875rem" }}>
            Question {currentQuestion + 1} of {questions.length}
          </p>
          <h2 className="question-text">{question.question}</h2>
          <div>
            {question.answers.map((answer, index) => (
              <button
                key={index}
                className="answer-button"
                onClick={() => handleAnswer(answer.personality)}
              >
                {answer.text}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const { primary, secondary } = getResults();
  const primaryResult = personalities[primary];
  const secondaryResult = personalities[secondary];

  return (
    <div className="quiz-container" style={{ paddingTop: "4rem" }}>
      <div className="quiz-card" style={{ textAlign: "center" }}>
        <p style={{ color: "var(--text-muted)", marginBottom: "0.5rem" }}>Your result is in...</p>
        <h1 className="result-title">
          You&apos;re a {primaryResult.name}!
        </h1>
        <Image
          src={primaryResult.image}
          alt={primaryResult.coffee}
          width={400}
          height={300}
          className="result-image"
          style={{ width: "100%", height: "auto" }}
        />
        <p className="result-coffee">Your drink: {primaryResult.coffee}</p>
        <p className="result-tagline">&ldquo;{primaryResult.tagline}&rdquo;</p>

        <div className="secondary-result">
          <p style={{ margin: 0 }}>
            But you&apos;ve also got a <strong>{secondaryResult.name}</strong> side.
          </p>
        </div>

        <div className="email-section">
          {emailSubmitted ? (
            <div className="email-success">
              <p className="email-success-text">You&apos;re all set!</p>
              <p className="email-success-subtext">We&apos;ll send your result and a special offer to your inbox.</p>
            </div>
          ) : (
            <>
              <p className="email-label">Save your result & get a free drink reward</p>
              <form onSubmit={handleEmailSubmit} className="email-form">
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="email-input"
                  required
                  disabled={emailLoading}
                />
                <button type="submit" className="email-button" disabled={emailLoading}>
                  {emailLoading ? "Saving..." : "Save Result"}
                </button>
              </form>
            </>
          )}
        </div>

        <div className="share-section">
          <p className="share-label">Share your result</p>
          <div className="share-buttons">
            <button
              className="share-button share-twitter"
              onClick={() => shareToTwitter(primaryResult.name)}
            >
              X
            </button>
            <button
              className="share-button share-facebook"
              onClick={shareToFacebook}
            >
              f
            </button>
            <button
              className="share-button share-copy"
              onClick={copyLink}
            >
              {copied ? "Copied!" : "Copy Link"}
            </button>
          </div>
        </div>

        <button className="retake-button" onClick={handleStart}>
          Retake Quiz
        </button>
      </div>
    </div>
  );
}
