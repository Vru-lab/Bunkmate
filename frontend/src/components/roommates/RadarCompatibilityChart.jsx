import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";

const LABELS = {
  liveliness: "Liveliness",
  cleanliness: "Cleanliness",
  work_schedule: "Work Schedule",
  sleep_schedule: "Sleep Schedule",
  shared_interests: "Shared Interests",
};

export const RadarCompatibilityChart = ({ breakdown }) => {
  const data = Object.keys(LABELS).map((key) => ({
    dimension: LABELS[key],
    value: breakdown?.[key] ?? 0,
  }));
  return (
    <ResponsiveContainer width="100%" height={220}>
      <RadarChart data={data} outerRadius="75%">
        <PolarGrid stroke="hsl(var(--border))" strokeDasharray="3 3" />
        <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
        <Radar name="Compatibility" dataKey="value" stroke="#7c3aed" fill="rgba(124,58,237,0.18)" strokeWidth={2} dot={{ r: 3, fill: "#7c3aed", stroke: "#fff", strokeWidth: 2 }} />
      </RadarChart>
    </ResponsiveContainer>
  );
};
