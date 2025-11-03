import {
  Box,
  FormControl,
  FormControlLabel,
  Paper,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from "@mui/material";

import type { Errors, FormData } from "../AnswerFeedback";

import { RankButton } from "./styled";

const getRankIcon = (rank: number | null) => {
  if (rank === 1) return "🥇";
  if (rank === 2) return "🥈";
  if (rank === 3) return "🥉";
  if (rank && rank > 3) return `${rank}`;
  return null;
};

interface RankModelAnswersProps {
  formData: FormData;
  errors: Errors;
  handleRankChange: (modelName: string, rank: number) => void;
  ref: React.RefObject<HTMLDivElement | null>;
}

const RankModelAnswers = ({
  formData,
  errors,
  handleRankChange,
  ref,
}: RankModelAnswersProps) => {
  return (
    <Paper
      variant="outlined"
      sx={{ p: 3, mb: 3, bgcolor: "action.hover" }}
      ref={(el: HTMLDivElement | null) => {
        if (el) {
          ref.current = el;
        }
      }}
    >
      <Typography
        variant="subtitle1"
        gutterBottom
        sx={{ fontWeight: 600, mb: 1 }}
      >
        Rank Model Answers (1 = Best, {Object.keys(formData.models).length} =
        Worst) *
      </Typography>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ mb: 2, fontSize: "0.75rem" }}
      >
        Click on the rank buttons to quickly assign rankings.
      </Typography>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        {Object.entries(formData.models).map(([modelName, modelData]) => {
          const isRanked = modelData.rank !== null;
          return (
            <Paper
              key={modelName}
              variant="outlined"
              sx={{
                p: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                bgcolor: "background.paper",
                borderColor: errors.models?.[modelName]?.["rank"]
                  ? "error.main"
                  : "divider",
              }}
            >
              <Stack direction="row" alignItems="center" gap={1}>
                {isRanked && (
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {getRankIcon(modelData.rank)}
                  </Typography>
                )}
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {modelName}
                </Typography>
              </Stack>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <FormControl component="fieldset">
                  <RadioGroup
                    row
                    value={modelData.rank ?? ""}
                    onChange={(e) =>
                      handleRankChange(modelName, Number(e.target.value))
                    }
                    sx={{ gap: 1 }}
                  >
                    {Array.from(
                      { length: Object.keys(formData.models).length },
                      (_, i) => i + 1
                    ).map((rank) => (
                      <FormControlLabel
                        key={rank}
                        value={rank}
                        control={
                          <Radio
                            sx={{
                              display: "none",
                            }}
                          />
                        }
                        label={
                          <RankButton
                            isSelected={modelData.rank === rank}
                            hasError={!!errors.models?.[modelName]?.["rank"]}
                          >
                            {rank}
                          </RankButton>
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
              </Box>
            </Paper>
          );
        })}
      </Box>
    </Paper>
  );
};

export default RankModelAnswers;
