import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import LandingPage from "../components/LandingPage";
import CompanyInput from "../components/CompanyInput";
import BackendUnavailable from "../components/BackendUnavailable";

export default function App() {
  const [stage, setStage] = useState("landing");
  const [company, setCompany] = useState("");

  function handleSubmit(name) {
    setCompany(name);
    setStage("unavailable");
  }

  function handleReset() {
    setStage("input");
    setCompany("");
  }

  function handleGoToLanding() {
    setStage("landing");
    setCompany("");
  }

  return (
    <main>
      <AnimatePresence mode="wait">
        {stage === "landing" && (
          <motion.div
            key="landing"
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            transition={{
              duration: 0.4,
            }}
          >
            <LandingPage onLaunch={() => setStage("input")} />
          </motion.div>
        )}

        {stage === "input" && (
          <motion.div
            key="input"
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            transition={{
              duration: 0.3,
            }}
          >
            <CompanyInput
              onSubmit={handleSubmit}
              onBackToLanding={handleGoToLanding}
            />
          </motion.div>
        )}

        {stage === "unavailable" && (
          <motion.div
            key="unavailable"
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            transition={{
              duration: 0.3,
            }}
          >
            <BackendUnavailable
              company={company}
              onBack={handleReset}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
