/* eslint-disable no-undef */
import { v4 as uuidv4 } from "uuid";
const CallingExtensions = window.default;

// --- CONFIGURACIÓN ---
// Sustituye esta URL por la que te dé Vercel cuando subas tu carpeta /api
// Cambia esto:
// const BACKEND_URL = "https://tu-proyecto.vercel.app/api/make-call";

// Por esto (más seguro y automático):
const BACKEND_URL = "/api/make-call";

export const state = {
  userId: 0,
  toNumber: "",
  externalCallId: "",
};

const sizeInfo = {
  width: 400,
  height: 600,
};

const cti = new CallingExtensions({
  debugMode: true,
  eventHandlers: {
    onReady: ({ userId } = {}) => {
      state.userId = userId;
      
      // AUTO-LOGIN: El equipo no tiene que hacer clic en nada
      cti.initialized({
        isLoggedIn: true,
        isAvailable: true,
        sizeInfo,
      });
      console.log("Sonetel Connector: Listo para el usuario", userId);
    },

    onDialNumber: (data) => {
      const { phoneNumber } = data;
      state.toNumber = phoneNumber;
      state.externalCallId = uuidv4();

      // 1. Iniciamos la interfaz de llamada en HubSpot
      cti.outgoingCall({
        createEngagement: true,
        toNumber: state.toNumber,
        externalCallId: state.externalCallId,
      });

      // 2. Disparamos la llamada real vía Sonetel (a través de tu API)
      console.log("Llamando a Sonetel para el número:", phoneNumber);
      
      fetch(BACKEND_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toNumber: phoneNumber,
          hubspotUserId: state.userId
        })
      }).catch(err => console.error("Error llamando a la API:", err));
    },

    onEndCall: () => {
      // Cuando cuelgan en HubSpot, cerramos el widget
      window.setTimeout(() => {
        cti.callEnded();
      }, 500);
    },
  },
});