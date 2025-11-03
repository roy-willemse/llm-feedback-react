import { Box, keyframes } from "@mui/material";

const bounce = keyframes`
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
`;

const BouncingDots = () => {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
      {[0, 1, 2].map((index) => (
        <Box
          key={index}
          sx={{
            width: 6,
            height: 6,
            backgroundColor: "text.secondary",
            borderRadius: "50%",
            animation: `${bounce} 1.4s infinite ease-in-out both`,
            animationDelay: `${index * 0.16}s`,
          }}
        />
      ))}
    </Box>
  );
};

export default BouncingDots;
