import CloseIcon from "@mui/icons-material/Close";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { ROUTES } from "../../constants/routes";
import { useAppSelector } from "../../store/hooks";
import type {
  ConversationFeedback,
  ConversationModelFeedback,
} from "../../types/chat";
import ModelBadge from "../ModelBadge";
import RatingSelector from "../RatingSelector";

interface ConversationFeedbackModalProps {
  open: boolean;
  onClose: () => void;
  closeConversation?: boolean;
  onSubmit: (feedback: ConversationFeedback) => void;
}

interface Errors {
  models?: { [modelName: string]: { [key: string]: boolean } };
}

const ConversationFeedbackModal = ({
  open,
  onClose,
  closeConversation = false,
  onSubmit,
}: ConversationFeedbackModalProps) => {
  const navigate = useNavigate();
  const models = useAppSelector((state) => state.chat.model.all);

  const createInitialFeedbackData = (): ConversationFeedback => {
    const modelFeedback = models.reduce((acc, model) => {
      acc[model.id] = {
        coherentResponse: null,
        feedbackResponse: null,
      };
      return acc;
    }, {} as { [modelName: string]: ConversationModelFeedback });

    return {
      closed: closeConversation,
      models: modelFeedback,
    };
  };

  const [feedback, setFeedback] = useState<ConversationFeedback>(
    createInitialFeedbackData()
  );

  const [errors, setErrors] = useState<Errors>({
    models: {},
  });

  useEffect(() => {
    if (open) {
      setFeedback(createInitialFeedbackData());
      setErrors({
        models: {},
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, closeConversation, models]);

  const handleModelFieldChange = (
    modelName: string,
    field: "coherentResponse" | "feedbackResponse",
    value: number
  ) => {
    setFeedback((prev) => ({
      ...prev,
      models: {
        ...prev.models,
        [modelName]: {
          ...prev.models[modelName],
          [field]: value,
        } as ConversationModelFeedback,
      },
    }));

    setErrors((prev) => ({
      ...prev,
      models: {
        ...prev.models,
        [modelName]: {
          ...prev.models?.[modelName],
          [field]: false,
        },
      },
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Errors = {
      models: {},
    };

    Object.entries(feedback.models).forEach(([modelName, modelFeedback]) => {
      const modelErrors: { [key: string]: boolean } = {};

      if (modelFeedback["coherentResponse"] === null) {
        modelErrors["coherentResponse"] = true;
      }
      if (modelFeedback["feedbackResponse"] === null) {
        modelErrors["feedbackResponse"] = true;
      }

      if (Object.keys(modelErrors).length > 0) {
        newErrors.models![modelName] = modelErrors;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors.models ?? {}).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onSubmit(feedback);
      onClose();
      if (feedback.closed) {
        navigate(ROUTES.HOME);
      }
      setFeedback(createInitialFeedbackData());
      setErrors({
        models: {},
      });
    }
  };

  const handleCancel = () => {
    onClose();
    setErrors({
      models: {},
    });
  };

  const questions = [
    {
      key: "coherentResponse" as keyof ConversationModelFeedback,
      text: "The model responded coherently throughout the conversation.",
      boldWord: "coherently",
      required: true,
    },
    {
      key: "feedbackResponse" as keyof ConversationModelFeedback,
      text: "The model responded well to feedback provided throughout the conversation.",
      boldWord: "feedback",
      required: true,
    },
  ];

  const renderQuestionText = (
    text: string,
    boldWord: string,
    required: boolean
  ) => {
    const parts = text.split(boldWord);
    return (
      <span>
        {parts[0]}
        <strong>{boldWord}</strong>
        {parts[1]}
        {required && " *"}
      </span>
    );
  };

  return (
    <Dialog
      open={open}
      onClose={handleCancel}
      maxWidth="lg"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: 2,
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          pb: 1,
        }}
      >
        <Box>
          <Typography variant="h5" component="div" fontWeight="bold">
            Conversation Feedback
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 1, mb: 2 }}
          >
            This feedback will be used to further improve the models
          </Typography>
        </Box>
        <IconButton
          onClick={handleCancel}
          size="small"
          sx={{ mt: -0.5, mr: -0.5 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        <TableContainer
          component={Paper}
          sx={{ boxShadow: "none", border: 1, borderColor: "divider" }}
        >
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: "action.hover" }}>
                <TableCell sx={{ border: 1, borderColor: "divider", pb: 1 }}>
                  <Typography variant="subtitle2">Question</Typography>
                </TableCell>
                {Object.entries(feedback.models).map(([modelName]) => (
                  <TableCell
                    key={modelName}
                    sx={{ border: 1, borderColor: "divider", pb: 1 }}
                  >
                    <Box sx={{ mb: 1 }}>
                      <ModelBadge name={modelName} />
                    </Box>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {questions.map((question) => (
                <TableRow key={question.key}>
                  <TableCell
                    sx={{
                      border: 1,
                      borderColor: "divider",
                      py: 4,
                      pr: 3,
                      mt: 2,
                      verticalAlign: "middle",
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        color: Object.values(errors.models ?? {}).some(
                          (modelErrors) => modelErrors[question.key]
                        )
                          ? "error.main"
                          : "inherit",
                      }}
                    >
                      {renderQuestionText(
                        question.text,
                        question.boldWord,
                        question.required
                      )}
                    </Typography>
                  </TableCell>
                  {Object.entries(feedback.models).map(
                    ([modelName, modelFeedback]) => (
                      <TableCell
                        key={modelName}
                        sx={{
                          border: 1,
                          borderColor: "divider",
                          py: 2,
                          verticalAlign: "middle",
                        }}
                      >
                        <RatingSelector
                          value={modelFeedback[question.key]}
                          onChange={(value) =>
                            handleModelFieldChange(
                              modelName,
                              question.key as
                                | "coherentResponse"
                                | "feedbackResponse",
                              value
                            )
                          }
                          error={!!errors.models?.[modelName]?.[question.key]}
                          tooltips={[
                            "Strongly Disagree",
                            "Disagree",
                            "Neutral",
                            "Agree",
                            "Strongly Agree",
                          ]}
                          sx={{ mb: 0 }}
                        />
                      </TableCell>
                    )
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button onClick={handleCancel} color="inherit">
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          sx={{ minWidth: 120 }}
        >
          {feedback.closed ? "Submit and close conversation" : "Submit"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConversationFeedbackModal;
