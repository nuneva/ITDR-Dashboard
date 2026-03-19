import React from "react";
import { Typography, Stack, Box } from "@mui/material";
import { BootstrapIcon } from "../theme";
import { Alert } from "../data/alertsData";

interface AlertContextCardProps {
  alert: Alert;
}

export const AlertContextCard: React.FC<AlertContextCardProps> = ({
  alert,
}) => {
  // Calculate time window between first and last event
  const firstEventTime = new Date(alert.firstEventTime).getTime();
  const lastEventTime = new Date(alert.lastEventTime).getTime();
  const timeDiffMinutes = Math.round(
    (lastEventTime - firstEventTime) / (1000 * 60),
  );
  const timeWindowText =
    timeDiffMinutes < 60
      ? `${timeDiffMinutes} minutes`
      : `${Math.floor(timeDiffMinutes / 60)} hours ${timeDiffMinutes % 60} minutes`;

  return (
    <Box sx={{ p: 2.5 }}>
      <Stack spacing={1.5}>
          {/* Correlation Factors - Compact Grid */}
          <Box>
            <Stack direction="row" spacing={0.75} alignItems="flex-start">
                <BootstrapIcon
                  name="exclamation-triangle-fill"
                  size={14}
                  color="#d32f2f"
                />
                <Box>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 600,
                      color: "error.dark",
                      mb: 0.25,
                      fontSize: "0.85rem",
                    }}
                  >
                    Why This Triggered
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ fontSize: "0.8rem", lineHeight: 1.5 }}
                  >
                    The account authenticated from{" "}
                    <strong>
                      {new Set(alert.events.map((e) => e.context.country)).size}{" "}
                      different
                      {new Set(alert.events.map((e) => e.context.country))
                        .size > 1
                        ? " countries"
                        : " country"}
                    </strong>{" "}
                    within just <strong>{timeWindowText}</strong>, making it
                    physically impossible for a legitimate user to travel
                    between these locations.
                    {(() => {
                      const sortedEvents = [...alert.events].sort(
                        (a, b) =>
                          new Date(a.timestamp).getTime() -
                          new Date(b.timestamp).getTime(),
                      );
                      const lastEvent = sortedEvents[sortedEvents.length - 1];
                      const isLastEventFromDifferentCountry =
                        sortedEvents.length > 1 &&
                        lastEvent.context.country !==
                          sortedEvents[sortedEvents.length - 2].context.country;

                      return isLastEventFromDifferentCountry ? (
                        <>
                          {" "}
                          The{" "}
                          <strong>
                            successful authentication from{" "}
                            {lastEvent.context.city},{" "}
                            {lastEvent.context.country}
                          </strong>{" "}
                          confirms the account has been compromised.
                        </>
                      ) : null;
                    })()}
                  </Typography>
                </Box>
              </Stack>
            </Box>
      </Stack>
    </Box>
  );
};

