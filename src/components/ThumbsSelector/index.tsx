import SentimentNeutralIcon from "@mui/icons-material/SentimentNeutral";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import {
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Box,
} from "@mui/material";

interface ThumbsSelectorProps {
  label?: string;
  value: number | null;
  onChange: (value: number) => void;
  error?: boolean;
}

const ThumbsSelector = ({
  label,
  value,
  onChange,
  error = false,
}: ThumbsSelectorProps) => {
  const options = [
    { value: 1, icon: <ThumbUpIcon />, label: "Thumbs Up" },
    { value: 0, icon: <SentimentNeutralIcon />, label: "Neutral" },
    { value: -1, icon: <ThumbDownIcon />, label: "Thumbs Down" },
  ];

  return (
    <FormControl
      component="fieldset"
      sx={{ mb: 2, width: "100%" }}
      error={error}
    >
      {label && (
        <FormLabel
          component="legend"
          sx={{
            mb: 1,
            fontSize: "0.875rem",
            fontWeight: 500,
            color: error ? "error.main" : "text.primary",
          }}
        >
          {label}
        </FormLabel>
      )}
      <RadioGroup
        row
        value={value ?? ""}
        onChange={(e) => onChange(Number(e.target.value))}
        sx={{ gap: 2 }}
      >
        {options.map((option) => (
          <FormControlLabel
            key={option.value}
            value={option.value}
            control={
              <Radio
                sx={{
                  display: "none",
                }}
              />
            }
            label={
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    border: 2,
                    borderColor: (() => {
                      if (value === option.value) return "primary.main";
                      if (error) return "error.main";
                      return "action.disabled";
                    })(),
                    backgroundColor:
                      value === option.value
                        ? "primary.main"
                        : "background.paper",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.125rem",
                    cursor: "pointer",
                    "&:hover": {
                      borderColor: (() => {
                        if (value === option.value) return "primary.main";
                        if (error) return "error.main";
                        return "primary.light";
                      })(),
                      backgroundColor:
                        value === option.value
                          ? "primary.main"
                          : "action.hover",
                    },
                    "& .MuiSvgIcon-root": {
                      fontSize: "1.125rem",
                      color:
                        value === option.value
                          ? "primary.contrastText"
                          : "text.primary",
                    },
                  }}
                >
                  {option.icon}
                </Box>
              </Box>
            }
            sx={{
              margin: 0,
              "& .MuiFormControlLabel-label": {
                marginLeft: 0,
              },
            }}
          />
        ))}
      </RadioGroup>
    </FormControl>
  );
};

export default ThumbsSelector;
