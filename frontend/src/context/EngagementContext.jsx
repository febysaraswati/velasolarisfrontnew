import { createContext, useContext, useEffect, useState } from "react";

const EngagementContext = createContext(null);

const loadStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

export function EngagementProvider({ children }) {
  const [consultations, setConsultations] = useState(() =>
    loadStorage("vs_consultations", [])
  );
  const [feedbacks, setFeedbacks] = useState(() =>
    loadStorage("vs_feedbacks", [])
  );

  useEffect(() => {
    localStorage.setItem("vs_consultations", JSON.stringify(consultations));
  }, [consultations]);

  useEffect(() => {
    localStorage.setItem("vs_feedbacks", JSON.stringify(feedbacks));
  }, [feedbacks]);

  const addConsultation = (payload) => {
    setConsultations((prev) => [
      {
        id: Date.now(),
        status: "Baru",
        ...payload,
        created_at: new Date().toLocaleDateString("id-ID"),
      },
      ...prev,
    ]);
  };

  const updateConsultationStatus = (consultationId, status) => {
    setConsultations((prev) =>
      prev.map((c) => (c.id === Number(consultationId) ? { ...c, status } : c))
    );
  };

  const addFeedback = (payload) => {
    setFeedbacks((prev) => [
      {
        id: Date.now(),
        ...payload,
        created_at: new Date().toLocaleDateString("id-ID"),
      },
      ...prev,
    ]);
  };

  const deleteFeedback = (feedbackId) => {
    setFeedbacks((prev) => prev.filter((f) => f.id !== Number(feedbackId)));
  };

  return (
    <EngagementContext.Provider
      value={{
        consultations,
        setConsultations,
        feedbacks,
        setFeedbacks,
        addConsultation,
        updateConsultationStatus,
        addFeedback,
        deleteFeedback,
      }}
    >
      {children}
    </EngagementContext.Provider>
  );
}

export const useEngagement = () => useContext(EngagementContext);