import { Typography } from "@mui/material";

interface ModelBadgeProps {
  name: string;
}

const ModelBadge = ({ name }: ModelBadgeProps) => {
  return (
    <Typography
      variant="caption"
      sx={{
        bgcolor: "modelBadge.main",
        px: 1.5,
        py: 0.5,
        m: 0,
        borderRadius: 6,
        fontWeight: 500,
      }}
    >
      {name}
    </Typography>
  );
};

export default ModelBadge;
