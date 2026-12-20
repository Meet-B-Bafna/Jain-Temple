import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowRight,
  Sparkles,
  Award,
  Download,
  Check,
  Landmark,
  QrCode,
  Trophy,
  ScrollText,
} from "lucide-react";

import { getVisitedTemples } from "../services/darshan";
import { getTemples } from "../services/api";

import {
  CERTIFICATE_TIERS,
  getCertificateTier,
  downloadCertificate,
  createCertificatePreview,
} from "../utils/certificate";

const NAME_PATTERN = /^[A-Za-z][A-Za-z .'-]*$/;

const STEPS = [
  {
    icon: Landmark,
    title: "Explore Temples",
    text: "Discover sacred Jain temples across Lonavala.",
  },
  {
    icon: QrCode,
    title: "Scan QR Codes",
    text: "Explore temple information using their QR codes.",
  },
  {
    icon: Trophy,
    title: "Explore Achievements",
    text: "Discover the Bronze, Silver and Elite certificate designs.",
  },
  {
    icon: ScrollText,
    title: "Get Certificates",
    text: "Choose and download your free digital certificate.",
  },
];

const PREVIEW_THEMES = {
  bronze: {
    accent: "#b87333",
  },

  silver: {
    accent: "#808ea6",
  },

  elite: {
    accent: "#d6ac54",
  },
};

const RING_RADIUS = 54;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

function Journey() {
  const certificateRef = useRef(null);

  const [visitedCount] = useState(
    () => getVisitedTemples().length
  );

  const [totalTemples, setTotalTemples] = useState(9);
  const [templeLoading, setTempleLoading] = useState(true);

  const [selectedTier, setSelectedTier] = useState("bronze");
  const [name, setName] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [generating, setGenerating] = useState(false);

  const [previewUrl, setPreviewUrl] = useState("");
  const [previewCertificateNumber, setPreviewCertificateNumber] =
    useState("");

  useEffect(() => {
    async function loadTempleCount() {
      try {
        const temples = await getTemples();
        setTotalTemples(temples.length);
      } catch (err) {
        console.error("Unable to fetch temple count:", err);
      } finally {
        setTempleLoading(false);
      }
    }

    loadTempleCount();
  }, []);

  // Generate the actual PDF for the live preview.

  useEffect(() => {
    let currentUrl = "";
    let cancelled = false;

    async function updatePreview() {
      try {
        const result = await createCertificatePreview({
          name: name.trim() || "Your Name",
          tier: selectedTier,
          totalTemples,
        });

        if (cancelled) {
          URL.revokeObjectURL(result.url);
          return;
        }

        currentUrl = result.url;

        setPreviewUrl(result.url);
        setPreviewCertificateNumber(
          result.certificateNumber
        );
      } catch (err) {
        console.error("Certificate preview error:", err);
      }
    }

    updatePreview();

    return () => {
      cancelled = true;

      if (currentUrl) {
        URL.revokeObjectURL(currentUrl);
      }
    };
  }, [name, selectedTier, totalTemples]);

  const shownCount = Math.min(
    visitedCount,
    totalTemples
  );

  const nextMilestone = [
    { threshold: 3, label: "Bronze" },
    { threshold: 5, label: "Silver" },
    { threshold: totalTemples, label: "Elite" },
  ].find(
    (milestone) => visitedCount < milestone.threshold
  );

  const pathFill =
    totalTemples > 1
      ? Math.max(0, shownCount - 1) /
        (totalTemples - 1)
      : 0;

  const selectedCertificate = getCertificateTier(
    selectedTier,
    totalTemples
  );

  function scrollToCertificate() {
    certificateRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  async function handleDownload(event) {
    event.preventDefault();

    const cleanedName = name
      .trim()
      .replace(/\s+/g, " ");

    if (cleanedName.length < 2) {
      setError("Please enter your name.");
      return;
    }

    if (!NAME_PATTERN.test(cleanedName)) {
      setError(
        "Please enter your name using English letters only."
      );
      return;
    }

    setError("");
    setSuccess("");
    setGenerating(true);

    try {
      const result = await downloadCertificate({
        name: cleanedName,
        tier: selectedTier,
        totalTemples,
        certificateNumber: previewCertificateNumber,
      });

      setSuccess(
        `Certificate downloaded successfully! Certificate number: ${result.certificateNumber}`
      );
    } catch (err) {
      console.error("Certificate generation error:", err);

      setError(
        "The certificate download may have started, but recording its generation failed. Please try again."
      );
    } finally {
      setGenerating(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#29251f] text-white">

      {/* HERO */}

      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage: "url('/palitana.jpg')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-b from-[#211d18]/70 via-[#29251f]/80 to-[#29251f]" />

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 sm:py-24 md:grid-cols-[1.2fr_1fr]">

          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#e8bd78]/40 bg-black/25 px-4 py-1.5">
              <Sparkles
                size={14}
                className="text-[#e8bd78]"
              />

              <span className="text-xs font-bold uppercase tracking-[3px] text-[#e8bd78]">
                Your Spiritual Experience
              </span>
            </div>

            <h1 className="font-serif text-4xl leading-tight sm:text-6xl">
              Begin Your Own
              <span className="block italic text-[#e8bd78]">
                Jain Darshan Journey.
              </span>
            </h1>

            <p className="mt-7 max-w-xl leading-8 text-white/70">
              Discover Jain temples across Lonavala, explore their
              history and information, and celebrate your interest
              in Jain Darshan with a free digital certificate.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Link
                to="/temples"
                className="group flex min-h-14 items-center justify-center gap-2 rounded-full bg-[#c18a43] px-8 text-base font-semibold transition duration-300 hover:-translate-y-0.5 hover:bg-[#a96b24] hover:shadow-lg hover:shadow-black/30"
              >
                Explore Temples

                <ArrowRight
                  size={18}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>

              <button
                type="button"
                onClick={scrollToCertificate}
                className="flex min-h-14 items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-8 text-base font-semibold transition duration-300 hover:-translate-y-0.5 hover:bg-white/20"
              >
                <Award size={18} />
                Get Certificate
              </button>
            </div>
          </div>

          {/* TEMPLE PROGRESS */}

          <div className="mx-auto w-full max-w-sm rounded-3xl border border-[#c18a43]/30 bg-white/[0.05] p-8 text-center backdrop-blur">
            <div className="relative mx-auto h-48 w-48">
              <svg
                viewBox="0 0 140 140"
                className="h-full w-full -rotate-90"
              >
                <circle
                  cx="70"
                  cy="70"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="10"
                />

                <circle
                  cx="70"
                  cy="70"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="#c18a43"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={RING_LENGTH}
                  strokeDashoffset={
                    RING_LENGTH *
                    (1 -
                      (totalTemples
                        ? shownCount / totalTemples
                        : 0))
                  }
                  className="transition-all duration-1000 ease-out"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="font-serif text-5xl font-bold text-[#e8bd78]">
                  {shownCount}
                </p>

                <p className="text-sm text-white/55">
                  of {templeLoading ? "..." : totalTemples} temples
                </p>
              </div>
            </div>

            <p className="mt-6 text-sm text-white/70">
              {nextMilestone
                ? `${Math.max(
                    0,
                    nextMilestone.threshold - visitedCount
                  )} more temples to reach ${nextMilestone.label}`
                : "Explore the complete Jain Darshan!"}
            </p>

            <p className="mt-3 text-xs text-[#e8bd78]">
              Certificate downloads are free for everyone.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">

        {/* JOURNEY PATH */}

        <section className="rounded-3xl border border-[#c18a43]/25 bg-white/[0.04] p-6 sm:p-10">
          <h2 className="font-serif text-2xl sm:text-3xl">
            Your Journey Path
          </h2>

          <p className="mt-2 text-sm text-white/55">
            Explore the temples and discover the Jain heritage of Lonavala.
          </p>

          <div className="relative mt-10">
            <div className="absolute left-[5%] right-[5%] top-5 hidden h-0.5 bg-white/10 sm:block">
              <div
                className="h-full bg-[#c18a43] transition-all duration-1000"
                style={{
                  width: `${pathFill * 100}%`,
                }}
              />
            </div>

            <div className="relative grid grid-cols-5 gap-y-8 sm:grid-cols-10">
              {Array.from(
                { length: totalTemples },
                (_, index) => {
                  const number = index + 1;
                  const reached = number <= visitedCount;

                  return (
                    <div
                      key={number}
                      className="flex flex-col items-center text-center"
                    >
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full border-2 font-serif text-sm font-bold ${
                          reached
                            ? "border-transparent bg-[#c18a43] text-white"
                            : "border-white/20 bg-[#29251f] text-white/40"
                        }`}
                      >
                        {reached ? (
                          <Check size={17} />
                        ) : (
                          number
                        )}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}

        <section className="mt-16">
          <h2 className="text-center font-serif text-2xl sm:text-3xl">
            How It Works
          </h2>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.title}
                  className="group relative rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#c18a43]/50 hover:bg-white/[0.07]"
                >
                  <span className="absolute right-5 top-4 font-serif text-4xl font-bold text-white/[0.07]">
                    {index + 1}
                  </span>

                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#c18a43] transition duration-300 group-hover:scale-110">
                    <Icon size={22} />
                  </div>

                  <h3 className="mt-5 font-serif text-lg">
                    {step.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-white/60">
                    {step.text}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* CERTIFICATE OPTIONS */}

        <section className="mt-16">
          <h2 className="text-center font-serif text-2xl sm:text-3xl">
            Choose Your Certificate
          </h2>

          <p className="mt-3 text-center text-sm text-white/55">
            All three certificate designs are free to download.
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {CERTIFICATE_TIERS.map((tier) => {
              const selected = selectedTier === tier.key;

              const threshold =
                tier.key === "elite"
                  ? totalTemples
                  : tier.threshold;

              return (
                <button
                  key={tier.key}
                  type="button"
                  onClick={() => {
                    setSelectedTier(tier.key);
                    setError("");
                    setSuccess("");
                  }}
                  className="relative overflow-hidden rounded-2xl border p-6 text-left transition duration-300 hover:-translate-y-1"
                  style={{
                    borderColor: selected
                      ? PREVIEW_THEMES[tier.key].accent
                      : "rgba(255,255,255,0.12)",

                    backgroundColor: selected
                      ? `${PREVIEW_THEMES[tier.key].accent}18`
                      : "rgba(255,255,255,0.04)",

                    boxShadow: selected
                      ? `0 0 35px ${PREVIEW_THEMES[tier.key].accent}22`
                      : undefined,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="text-xs font-bold uppercase tracking-[3px]"
                      style={{
                        color: PREVIEW_THEMES[tier.key].accent,
                      }}
                    >
                      {tier.badge}
                    </span>

                    {selected && (
                      <Check
                        size={21}
                        style={{
                          color: PREVIEW_THEMES[tier.key].accent,
                        }}
                      />
                    )}
                  </div>

                  <h3 className="mt-5 font-serif text-2xl">
                    {tier.title}
                  </h3>

                  <p className="mt-3 text-sm text-white/60">
                    {tier.key === "elite"
                      ? `Complete collection featuring all ${threshold} temples.`
                      : `${threshold}-temple milestone certificate design.`}
                  </p>

                  <div className="mt-6 flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#e8bd78]">
                      FREE
                    </span>

                    <span className="text-xs text-white/40">
                      Select Certificate
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* CERTIFICATE GENERATOR */}

        <section
          ref={certificateRef}
          className="mt-16 scroll-mt-24 rounded-3xl border border-[#c18a43]/30 bg-white/[0.04] p-6 sm:p-10"
        >
          <div className="mb-8 flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#c18a43]">
              <Award size={24} />
            </div>

            <div>
              <h2 className="font-serif text-2xl sm:text-3xl">
                Get Your Free Certificate
              </h2>

              <p className="mt-1 text-sm text-white/55">
                Select a design, enter your name and download your certificate.
              </p>
            </div>
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-2">

            {/* FORM */}

            <form onSubmit={handleDownload}>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#c18a43]/15 px-4 py-1.5 text-sm font-semibold text-[#e8bd78]">
                <Check size={15} />
                {selectedCertificate.title}
              </div>

              <label
                htmlFor="certificate-name"
                className="mb-2 block text-sm font-semibold text-white/80"
              >
                Your Name
              </label>

              <input
                id="certificate-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                  setSuccess("");
                }}
                maxLength={60}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3.5 text-white outline-none transition placeholder:text-white/30 focus:border-[#c18a43] focus:ring-4 focus:ring-[#c18a43]/15"
              />

              {error && (
                <p className="mt-3 rounded-lg bg-red-500/15 p-3 text-sm text-red-300">
                  {error}
                </p>
              )}

              {success && (
                <p className="mt-3 break-words rounded-lg bg-green-500/15 p-3 text-sm text-green-300">
                  {success}
                </p>
              )}

              <button
                type="submit"
                disabled={generating}
                className="mt-6 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#c18a43] px-8 font-semibold transition duration-300 hover:-translate-y-0.5 hover:bg-[#a96b24] hover:shadow-lg disabled:opacity-60 sm:w-auto"
              >
                <Download size={18} />

                {generating
                  ? "Preparing Certificate..."
                  : "Download Free Certificate"}
              </button>

              <p className="mt-4 text-xs text-white/40">
                No login, payment or temple-visit verification required.
              </p>
            </form>

            {/* ACTUAL PDF LIVE PREVIEW */}

            <div>
              <p className="mb-3 text-center text-xs font-semibold uppercase tracking-widest text-white/40">
                Live Preview
              </p>

              <div className="mx-auto aspect-[1.414/1] w-full max-w-md overflow-hidden rounded-lg border border-[#c18a43]/50 bg-white shadow-2xl">
                {previewUrl ? (
                  <iframe
                    key={previewUrl}
                    src={`${previewUrl}#toolbar=0&navpanes=0&scrollbar=0&view=Fit`}
                    title="Certificate Preview"
                    className="h-full w-full border-0"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-gray-500">
                    Preparing certificate preview...
                  </div>
                )}
              </div>

              <p className="mt-3 text-center text-xs text-white/40">
                Preview of your actual downloadable certificate.
              </p>
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}

export default Journey;
