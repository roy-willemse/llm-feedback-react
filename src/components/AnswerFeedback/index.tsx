import { Typography, Box, TextField, Button } from "@mui/material";
import { useState, useRef, useEffect, useMemo } from "react";

import { useChat } from "../../hooks/useChat";
import { useAppSelector } from "../../store/hooks";
import type {
  FeedbackStatus,
  Question,
  QuestionModelFeedback,
} from "../../types/chat";
import ModelBadge from "../ModelBadge";
import RankModelAnswers from "../RankModelAnswers";
import RatingSelector from "../RatingSelector";
import ThumbsSelector from "../ThumbsSelector";

export interface Errors {
  models?: { [key: string]: { [key: string]: string } };
}

export interface FormData {
  models: {
    [key: string]: QuestionModelFeedback;
  };
  goldenAnswer: string;
  feedbackStatus: FeedbackStatus;
}

interface AnswerFeedbackProps {
  question: Question;
  onSubmitted: () => void;
}

const createInitialFormData = (
  question: Question,
  answers: { modelName: string }[]
): FormData => {
  const models = answers.reduce((acc, answer) => {
    acc[answer.modelName] = {
      modelRating: null,
      accuracy: null,
      hallucination: null,
      completeness: null,
      additionalFeedback: "",
      rank: null,
      documentsHelpful: null,
    };
    return acc;
  }, {} as { [key: string]: QuestionModelFeedback });

  if (question.feedback) {
    const existingModels = question.feedback.models;
    const mergedModels = { ...models, ...existingModels };

    return {
      ...question.feedback,
      models: mergedModels,
      feedbackStatus: "completed",
    };
  }

  return {
    models,
    goldenAnswer: "",
    feedbackStatus: "open",
  };
};

const AnswerFeedback = ({ question, onSubmitted }: AnswerFeedbackProps) => {
  const { submitFeedback } = useChat();
  const allAnswers = useAppSelector(
    (state) => state.chat.conversation.active?.answers ?? []
  );

  const answers = useMemo(
    () => allAnswers.filter((a) => a.questionId === question.id),
    [allAnswers, question.id]
  );

  const [formData, setFormData] = useState<FormData>(() =>
    createInitialFormData(question, answers)
  );

  const [errors, setErrors] = useState<Errors>({});
  const feedbackCompleted = formData.feedbackStatus === "completed";

  useEffect(() => {
    const newFormData = createInitialFormData(question, answers);
    setFormData(newFormData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id, answers.length]);

  const modelRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const rankModelAnswersRef = useRef<HTMLDivElement>(null);

  const handleModelFieldChange = (
    modelName: string,
    field: keyof QuestionModelFeedback,
    value: string | number
  ) => {
    setFormData((prev) => ({
      ...prev,
      models: {
        ...prev.models,
        [modelName]: {
          ...prev.models[modelName]!,
          [field]: value,
        } as QuestionModelFeedback,
      },
    }));
    if (errors.models?.[modelName]?.[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        if (newErrors.models?.[modelName]) {
          const modelErrors = { ...newErrors.models[modelName] };
          delete modelErrors[field];
          if (Object.keys(modelErrors).length === 0) {
            delete newErrors.models[modelName];
          } else {
            newErrors.models[modelName] = modelErrors;
          }
        }
        return newErrors;
      });
    }
  };

  const handleRankChange = (modelName: string, rank: number) => {
    setFormData((prev) => ({
      ...prev,
      models: {
        ...prev.models,
        [modelName]: {
          ...prev.models[modelName]!,
          rank,
        },
      },
    }));

    if (errors.models?.[modelName]?.["rank"]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        if (newErrors.models?.[modelName]) {
          const modelErrors = { ...newErrors.models[modelName] };
          delete modelErrors["rank"];
          if (Object.keys(modelErrors).length === 0) {
            delete newErrors.models[modelName];
          } else {
            newErrors.models[modelName] = modelErrors;
          }
        }
        return newErrors;
      });
    }
  };

  const handleGoldenAnswerChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      goldenAnswer: value,
    }));
  };

  const scrollToFirstError = (newErrors: Errors) => {
    const models = Object.entries(newErrors.models ?? {});

    const modelErrorFound = models.some(([modelName, modelErrors]) => {
      if (Object.keys(modelErrors).length > 0 && modelRefs.current[modelName]) {
        modelRefs.current[modelName].scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        return true;
      }
      return false;
    });

    if (modelErrorFound) return;

    return models.some(([, modelErrors]) => {
      const modelErrorsKeys = Object.keys(modelErrors);
      const rankError = modelErrorsKeys.find((key) => key === "rank");

      if (rankError) {
        rankModelAnswersRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        return true;
      }
      return false;
    });
  };

  const handleSubmit = () => {
    const newErrors: {
      models?: { [key: string]: { [key: string]: string } };
    } = {};

    newErrors.models = {};
    Object.entries(formData.models).forEach(([modelName, modelData]) => {
      const modelErrors: { [key: string]: string } = {};

      if (modelData.documentsHelpful === null) {
        modelErrors["documentsHelpful"] =
          "Please indicate if the documents are helpful";
      }
      if (modelData.modelRating === null) {
        modelErrors["modelRating"] = "Model rating is required";
      }
      if (modelData.accuracy === null) {
        modelErrors["accuracy"] = "Accuracy rating is required";
      }
      if (modelData.hallucination === null) {
        modelErrors["hallucination"] = "Hallucination rating is required";
      }
      if (modelData.completeness === null) {
        modelErrors["completeness"] = "Completeness rating is required";
      }
      if (modelData.rank === null) {
        modelErrors["rank"] = "Rank is required";
      }

      if (Object.keys(modelErrors).length > 0) {
        newErrors.models![modelName] = modelErrors;
      }
    });

    setErrors(newErrors);

    if (Object.keys(newErrors.models).length === 0) {
      submitFeedback(question.id, {
        goldenAnswer: formData.goldenAnswer,
        models: formData.models,
        feedbackStatus: "sending",
      });
      onSubmitted();
    } else {
      scrollToFirstError(newErrors);
    }
  };

  // If there are no models to evaluate, show a message
  if (Object.keys(formData.models).length === 0) {
    return (
      <Box sx={{ width: "100%", maxWidth: "100%" }}>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ textAlign: "center", py: 3 }}
        >
          No model answers available for feedback.
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: "100%",
      }}
    >
      {/* Model Evaluation Section */}
      <Box
        sx={{ borderTop: 1, borderBottom: 1, borderColor: "divider", mb: 2 }}
      >
        <Box>
          {/* Content */}
          <Box
            sx={{
              display: "flex",
              "& > *": {
                flex: 1,
                p: 2,
                wordWrap: "break-word",
              },
              "& > *:not(:last-child)": {
                borderRight: 1,
                borderColor: "divider",
              },
            }}
          >
            {Object.entries(formData.models).map(([modelName, modelData]) => (
              <Box
                key={modelName}
                ref={(el: HTMLDivElement | null) => {
                  modelRefs.current[modelName] = el;
                }}
              >
                <Box sx={{ mb: 2 }}>
                  <ModelBadge name={modelName} />
                </Box>

                {/* Documents Helpful  */}
                <ThumbsSelector
                  label="Are the retrieved documents helpful? *"
                  value={modelData.documentsHelpful}
                  onChange={(value) =>
                    handleModelFieldChange(modelName, "documentsHelpful", value)
                  }
                  error={!!errors.models?.[modelName]?.["documentsHelpful"]}
                />

                {/* Model Rating */}
                <ThumbsSelector
                  label="Answer Rating *"
                  value={modelData.modelRating}
                  onChange={(value) =>
                    handleModelFieldChange(modelName, "modelRating", value)
                  }
                  error={!!errors.models?.[modelName]?.["modelRating"]}
                />

                {/* Accuracy */}
                <RatingSelector
                  label="Accuracy *"
                  value={modelData.accuracy}
                  onChange={(value) =>
                    handleModelFieldChange(modelName, "accuracy", value)
                  }
                  description="Does the model provide factually correct information for the specific question?"
                  error={!!errors.models?.[modelName]?.["accuracy"]}
                  tooltips={[
                    "Incorrect",
                    "Mostly wrong",
                    "Partly correct",
                    "Mostly correct",
                    "Fully correct",
                  ]}
                />

                {/* Hallucination */}
                <RatingSelector
                  label="Hallucination *"
                  value={modelData.hallucination}
                  onChange={(value) =>
                    handleModelFieldChange(modelName, "hallucination", value)
                  }
                  description="To what extent does the model fabricate or 'make up' information not supported by documents?"
                  error={!!errors.models?.[modelName]?.["hallucination"]}
                  tooltips={[
                    "Severe hallucination",
                    "Frequent hallucination",
                    "Some hallucination",
                    "Minimal hallucination",
                    "No hallucination",
                  ]}
                />

                {/* Completeness */}
                <RatingSelector
                  label="Completeness *"
                  value={modelData.completeness}
                  onChange={(value) =>
                    handleModelFieldChange(modelName, "completeness", value)
                  }
                  description="Whether the provided answer is complete or not."
                  error={!!errors.models?.[modelName]?.["completeness"]}
                  tooltips={[
                    "Very incomplete",
                    "Incomplete",
                    "Partial",
                    "Mostly complete",
                    "Fully complete",
                  ]}
                />

                {/* Additional Feedback */}
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Additional Feedback (optional)"
                  value={modelData.additionalFeedback}
                  onChange={(e) =>
                    handleModelFieldChange(
                      modelName,
                      "additionalFeedback",
                      e.target.value
                    )
                  }
                  placeholder="Enter additional feedback..."
                  size="small"
                  sx={{ mt: 1 }}
                />
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
      <Box sx={{ p: 2 }}>
        {/* Ranking Section */}
        <RankModelAnswers
          formData={formData}
          errors={errors}
          handleRankChange={handleRankChange}
          ref={rankModelAnswersRef}
        />

        {/* Golden Answer Section */}
        <Box sx={{ mb: 3 }}>
          <Typography
            variant="subtitle1"
            gutterBottom
            sx={{ fontWeight: 600, mb: 2 }}
          >
            Golden Answer
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={3}
            value={formData.goldenAnswer}
            onChange={(e) => handleGoldenAnswerChange(e.target.value)}
            placeholder="Please provide the golden answer if it is known to you..."
            variant="outlined"
            size="small"
          />
        </Box>

        {/* Submit Button */}
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <Button
            variant="contained"
            onClick={handleSubmit}
            sx={{
              bgcolor: feedbackCompleted ? "success.light" : "primary.main",
              "&:hover": {
                bgcolor: feedbackCompleted ? "success.main" : "primary.dark",
              },
            }}
          >
            {feedbackCompleted ? "Update Feedback" : "Submit Feedback"}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default AnswerFeedback;
