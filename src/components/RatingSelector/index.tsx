import {
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Typography,
  Box,
  Tooltip,
  type Theme,
  type SxProps,
} from "@mui/material";

const AMOUNT_RATING_BUTTONS = 5;

interface RatingSelectorProps {
  label?: string;
  value: number | null;
  onChange: (value: number) => void;
  description?: string;
  error?: boolean;
  tooltips?: string[];
  sx?: SxProps<Theme>;
}

const RatingSelector = ({
  label,
  value,
  onChange,
  description,
  error = false,
  tooltips,
  sx,
}: RatingSelectorProps) => {
  return (
    <FormControl
      component="fieldset"
      sx={{ mb: 2, width: "100%", ...sx }}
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
      {description && (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 2, fontSize: "0.75rem" }}
        >
          {description}
        </Typography>
      )}
      <RadioGroup
        row
        value={value ?? ""}
        onChange={(e) => onChange(Number(e.target.value))}
        sx={{ gap: 1 }}
      >
        {Array.from(
          { length: AMOUNT_RATING_BUTTONS },
          (_, index) => index + 1
        ).map((rating) => {
          const tooltipText = tooltips?.[rating - 1];
          const ratingButton = (
            <FormControlLabel
              key={rating}
              value={rating}
              control={
                <Radio
                  sx={{
                    display: "none",
                  }}
                />
              }
              label={
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    border: 2,
                    borderColor: (() => {
                      if (value === rating) return "primary.main";
                      if (error) return "error.main";
                      return "action.disabled";
                    })(),
                    backgroundColor:
                      value === rating ? "primary.main" : "background.paper",
                    color:
                      value === rating
                        ? "primary.contrastText"
                        : "text.primary",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.75rem",
                    fontWeight: 500,
                    cursor: "pointer",
                    "&:hover": {
                      borderColor: (() => {
                        if (value === rating) return "primary.main";
                        if (error) return "error.main";
                        return "primary.light";
                      })(),
                      backgroundColor:
                        value === rating ? "primary.main" : "action.hover",
                    },
                  }}
                >
                  {rating}
                </Box>
              }
              sx={{
                margin: 0,
                "& .MuiFormControlLabel-label": {
                  marginLeft: 0,
                },
              }}
            />
          );

          return tooltipText ? (
            <Tooltip
              key={rating}
              title={tooltipText}
              arrow
              placement="top"
              slotProps={{
                tooltip: {
                  sx: {
                    bgcolor: "background.paper",
                    color: "text.primary",
                    border: 1,
                    borderColor: "primary.light",
                    "& .MuiTooltip-arrow": {
                      color: "primary.light",
                    },
                  },
                },
              }}
            >
              {ratingButton}
            </Tooltip>
          ) : (
            ratingButton
          );
        })}
      </RadioGroup>
    </FormControl>
  );
};

export default RatingSelector;
