export const url =
  process.env.NODE_ENV === "development"
    ? "http://localhost:9090/api/v1/"
    : "/api/v1/";
export const token =
  process.env.NODE_ENV === "development"
    ? ""
    : new URLSearchParams(window.location.search).get("jwt");

export const wsUrl =
  process.env.NODE_ENV === "development"
    ? "http://localhost:9090/websocket"
    : "/websocket";
