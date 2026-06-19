const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

const HA_URL = "https://demo.lumihomepro1.com";
const HA_TOKEN = process.env.HA_TOKEN || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJlZjhiMWQwYzU2Y2E0ZGViYWU1OWE5ZDczMWIxZTUzNyIsImlhdCI6MTc4MTg1NDA0MSwiZXhwIjoyMDk3MjE0MDQxfQ.6Akdgg3nj1KahY9kTbdOh1GKppR_Kt4miYBkGQBPilM";

const entities = {
  light1: "light.row_5",
  light2: "light.row_4",
  light3: "light.row_3",
  light4: "light.row_1_2"
};

const headers = {
  Authorization: `Bearer ${HA_TOKEN}`,
  "Content-Type": "application/json"
};

async function controlLight(entityId, action) {
  const service = action === "on" ? "turn_on" : "turn_off";

  await axios.post(
    `${HA_URL}/api/services/light/${service}`,
    {
      entity_id: entityId
    },
    {
      headers
    }
  );

  const stateRes = await axios.get(
    `${HA_URL}/api/states/${entityId}`,
    {
      headers
    }
  );

  return stateRes.data.state;
}

app.get("/:light/:action", async (req, res) => {
  try {
    const { light, action } = req.params;

    const entityId = entities[light];

    if (!entityId) {
      return res.status(404).json({
        success: false,
        message: "Invalid light name"
      });
    }

    if (!["on", "off"].includes(action.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: "Action must be on or off"
      });
    }

    const state = await controlLight(
      entityId,
      action.toLowerCase()
    );

    return res.status(200).json({
      success: true,
      light,
      entity: entityId,
      current_state: state,
      message: `${light} is now ${state.toUpperCase()}`
    });

  } catch (error) {
    const errorMessage =
      error.response?.data ||
      error.message ||
      "Unknown Error";

    console.error("HA ERROR:", errorMessage);

    return res.status(500).json({
      success: false,
      message: "Failed to control light",
      error: errorMessage
    });
  }
});

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Home Assistant API Running"
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});