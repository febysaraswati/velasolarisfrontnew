import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiRequest, mapConsultationFromApi } from "../utils/api";
import { useAuth } from "./AuthContext";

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
  const { currentUser } = useAuth();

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

  const refreshConsultations = useCallback(async () => {
    const path =
      currentUser?.role === "admin"
        ? "/api/admin/consultations"
        : "/api/consultations";
    const res = await apiRequest(path);
    const list = (res.consultations?.data || []).map(mapConsultationFromApi);
    setConsultations(list);
    return list;
  }, [currentUser?.role]);

  useEffect(() => {
    if (!currentUser || !localStorage.getItem("vs_token")) {
      setConsultations([]);
      return;
    }

    refreshConsultations().catch((err) =>
      console.error("Gagal memuat konsultasi:", err)
    );
  }, [currentUser, refreshConsultations]);

  const addConsultation = async (payload) => {
    const res = await apiRequest("/api/consultations", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const mapped = mapConsultationFromApi(res.consultation);
    setConsultations((prev) => [mapped, ...prev]);
    return mapped;
  };

  const updateConsultationStatus = async (consultationId, status, extra = {}) => {
    const res = await apiRequest(`/api/admin/consultations/${consultationId}`, {
      method: "PATCH",
      body: JSON.stringify({ status, ...extra }),
    });
    const updated = mapConsultationFromApi(res.consultation);
    setConsultations((prev) =>
      prev.map((c) => (Number(c.id) === Number(consultationId) ? updated : c))
    );
    return updated;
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
        refreshConsultations,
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