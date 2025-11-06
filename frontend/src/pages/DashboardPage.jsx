import React from "react";
import { Box, Card, CardContent, Typography } from "@mui/material";

export default function DashboardPage() {
  return (
    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh" }}>
      <Card sx={{ maxWidth: 600, width: "100%", p: 1 }}>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            Dashboard
          </Typography>
          <Typography color="text.secondary">
            Welcome to the Barangay Information System. Use the navigation to access features.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}


