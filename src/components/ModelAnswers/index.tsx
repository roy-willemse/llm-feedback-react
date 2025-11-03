import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import {
  Typography,
  Paper,
  Box,
  IconButton,
  Collapse,
  useTheme,
} from "@mui/material";
import { createSelector } from "@reduxjs/toolkit";
import { useState, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import "katex/dist/katex.min.css";

import { useAppSelector } from "../../store/hooks";
import type { Answer } from "../../types/chat";
import AgentStatus from "../AgentStatus";
import AnswerActionsBar from "../AnswerActionsBar";
import AnswerErrorBox from "../AnswerErrorBox";
import AnswerFeedback from "../AnswerFeedback";
import BouncingDots from "../BouncingDots";
import FeedbackChip from "../FeedbackChip";
import ModelBadge from "../ModelBadge";
import SourceList from "../SourceList";

interface ModelAnswersProps {
  questionId: string;
}

const selectAnswersForQuestion = createSelector(
  [
    (state: {
      chat: { conversation: { active: { answers: Answer[] } | null } };
    }) => state.chat.conversation.active?.answers ?? [],
    (_: unknown, questionId: string) => questionId,
  ],
  (answers: Answer[], questionId: string) =>
    answers.filter((a: Answer) => a.questionId === questionId)
);

const ModelAnswers = ({ questionId }: ModelAnswersProps) => {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [hoveredAnswerId, setHoveredAnswerId] = useState<string | null>(null);
  const theme = useTheme();

  const question = useAppSelector((state) =>
    state.chat.conversation.active?.questions.find((q) => q.id === questionId)
  );
  const answers = useAppSelector((state) =>
    selectAnswersForQuestion(state, questionId)
  );

  const isMaximizing = useMemo(
    () => !!answers.find((a) => a.isMaximized),
    [answers]
  );
  const maximizedAnswer = useMemo(
    () => answers.find((a) => a.isMaximized) ?? null,
    [answers]
  );
  const visibleAnswers = useMemo(
    () => (maximizedAnswer ? [maximizedAnswer] : answers),
    [answers, maximizedAnswer]
  );

  const maximizedAnswerIndex = useMemo(() => {
    if (!maximizedAnswer) return -1;
    return answers.findIndex((a) => a.id === maximizedAnswer.id);
  }, [answers, maximizedAnswer]);

  const justifyContent = useMemo(() => {
    if (maximizedAnswerIndex === -1) return "flex-start";
    if (maximizedAnswerIndex === 0) return "flex-start";
    if (maximizedAnswerIndex === answers.length - 1) return "flex-end";
    return "center";
  }, [maximizedAnswerIndex, answers.length]);

  const getAnswerPosition = useMemo(() => {
    return (answerIndex: number): "left" | "middle" | "right" | null => {
      if (maximizedAnswerIndex === -1) return null;
      if (answerIndex === 0) return "left";
      if (answerIndex === answers.length - 1) return "right";
      return "middle";
    };
  }, [maximizedAnswerIndex, answers.length]);

  if (!question) return null;

  return (
    <>
      <Typography variant="subtitle1" gutterBottom>
        Model answers
      </Typography>
      <Paper
        elevation={1}
        sx={{ borderRadius: 4, overflow: "hidden", height: "auto" }}
      >
        {answers.length === 0 ? (
          <Box sx={{ p: 3, textAlign: "center" }}>
            <Typography variant="body2" color="text.secondary">
              No model answers available yet.
            </Typography>
          </Box>
        ) : (
          <>
            <Box
              sx={{
                bgcolor: "action.hover",
                p: 1,
                borderBottom: 1,
                borderColor: "divider",
                display: "flex",
                alignItems: "center",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  gap: 1,
                  justifyContent,
                  alignItems: "center",
                  width: "100%",
                }}
              >
                {visibleAnswers.map((answer) => (
                  <Box
                    key={answer.id}
                    sx={{
                      flex: `1 0 calc(100%/${visibleAnswers.length})`,
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <ModelBadge name={answer.modelName} />
                  </Box>
                ))}
              </Box>
            </Box>
            <Box
              sx={{
                display: "flex",
                alignItems: "stretch",
                justifyContent,
              }}
            >
              {answers.map((answer, index) => {
                const position = getAnswerPosition(index);
                const isCollapsed = isMaximizing && !answer.isMaximized;
                const basisWhenAll = `calc(100%/${answers.length})`;
                const flexValue = isMaximizing
                  ? answer.isMaximized
                    ? "1 0 100%"
                    : "0 0 0"
                  : `1 0 ${basisWhenAll}`;
                const hasContent = answer.content.trim().length > 0;
                const isLastVisibleAnswer = isMaximizing
                  ? answer.isMaximized
                  : index === answers.length - 1;

                return (
                  <Box
                    key={answer.id}
                    sx={{
                      transition:
                        "flex-basis 600ms cubic-bezier(0.4, 0, 0.2, 1), opacity 600ms cubic-bezier(0.4, 0, 0.2, 1)",
                      minWidth: 0,
                      display: "flex",
                      flexDirection: "column",
                      overflow: "hidden",
                      borderRight:
                        isCollapsed || isLastVisibleAnswer
                          ? "none"
                          : `1px solid ${theme.palette.divider}`,
                      flex: flexValue,
                      opacity: isCollapsed ? 0 : 1,
                      pointerEvents: isCollapsed ? "none" : "auto",
                      height: isCollapsed ? 0 : "auto",
                      minHeight: 0,
                    }}
                  >
                    <Box
                      onMouseEnter={() => setHoveredAnswerId(answer.id)}
                      onMouseLeave={() => setHoveredAnswerId(null)}
                      sx={{
                        p: 2,
                        display: "flex",
                        flexDirection: "column",
                        width: "100%",
                        flex: 1,
                        minHeight: 0,
                      }}
                    >
                      {hasContent && (
                        <AnswerActionsBar
                          answerId={answer.id}
                          questionId={questionId}
                          isMaximized={answer.isMaximized}
                          isVisible={hoveredAnswerId === answer.id}
                          position={position}
                        />
                      )}
                      <div style={{ width: "100%" }}>
                        <Box
                          sx={{
                            "& .katex": {
                              fontSize: "1rem",
                              lineHeight: "1.5rem",
                            },
                            "& .katex-display": {
                              fontSize: "1rem",
                              lineHeight: "1.5rem",
                            },
                            "& table": {
                              borderCollapse: "collapse",
                              margin: "1rem 0",
                              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                              borderRadius: "0.5rem",
                              overflow: "hidden",
                            },
                            "& th": {
                              backgroundColor: "primary.main",
                              color: "primary.contrastText",
                              padding: "0.75rem 1rem",
                              textAlign: "left",
                              fontWeight: 600,
                              borderBottom: "0.125rem solid",
                              borderBottomColor: "primary.dark",
                            },
                            "& td": {
                              padding: "0.75rem 1rem",
                              borderBottom: "0.0625rem solid",
                              borderBottomColor: "divider",
                              verticalAlign: "top",
                            },
                            "& tr:last-child td": {
                              borderBottom: "none",
                            },
                            "& tr:nth-of-type(even)": {
                              backgroundColor: "action.selected",
                            },
                          }}
                        >
                          {answer.content && (
                            <ReactMarkdown
                              remarkPlugins={[remarkGfm, remarkMath]}
                              rehypePlugins={[rehypeKatex]}
                            >
                              {answer.content}
                            </ReactMarkdown>
                          )}
                          {!answer.content && answer.isLoading && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                mt: 1,
                              }}
                            >
                              <AgentStatus
                                statusMessages={answer.statusMessages}
                              />
                            </Box>
                          )}
                          {answer.content && answer.isLoading && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                mt: 1,
                              }}
                            >
                              <BouncingDots />
                            </Box>
                          )}
                          {answer.isError && <AnswerErrorBox />}
                          {hasContent && (
                            <AnswerActionsBar
                              answerId={answer.id}
                              questionId={questionId}
                              isMaximized={answer.isMaximized}
                              isVisible={hoveredAnswerId === answer.id}
                              position={position}
                            />
                          )}
                        </Box>
                      </div>
                      {answer.documents.length > 0 && (
                        <Box
                          sx={{
                            pt: 2,
                            display: "flex",
                            justifyContent: "flex-end",
                          }}
                        >
                          <SourceList documents={answer.documents} />
                        </Box>
                      )}
                    </Box>
                  </Box>
                );
              })}
            </Box>
            <Box
              sx={{
                p: 0,
                borderTop: 1,
                borderColor: "divider",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  cursor: "pointer",
                  alignItems: "center",
                  justifyContent: "space-between",
                  bgcolor: "action.hover",
                  py: 1,
                  px: 2,
                }}
                onClick={() => setFeedbackOpen((open) => !open)}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Typography variant="subtitle1">Feedback</Typography>
                  <FeedbackChip status={question.feedback?.feedbackStatus} />
                </Box>
                <IconButton
                  onClick={(e) => {
                    e.stopPropagation();
                    setFeedbackOpen((open) => !open);
                  }}
                  sx={{
                    transform: feedbackOpen ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.2s",
                  }}
                >
                  <ExpandMoreIcon />
                </IconButton>
              </Box>
              <Collapse in={feedbackOpen}>
                <AnswerFeedback
                  question={question}
                  onSubmitted={() => setFeedbackOpen(false)}
                />
              </Collapse>
            </Box>
          </>
        )}
      </Paper>
    </>
  );
};

export default ModelAnswers;
