import { Box, Typography, Paper } from "@mui/material";
import moment from "moment";
import { shallowEqual } from "react-redux";

import { useAppSelector } from "../../store/hooks";

interface QuestionProps {
  questionId: string;
}

const Question = ({ questionId }: QuestionProps) => {
  const { content, timestamp } = useAppSelector((state) => {
    const question = state.chat.conversation.active?.questions.find(
      (q) => q.id === questionId
    );
    return {
      content: question?.content ?? "",
      timestamp: question?.timestamp ?? "",
    };
  }, shallowEqual);

  return (
    <Box>
      <Paper
        elevation={1}
        sx={{
          borderRadius: 3,
          bgcolor: "background.paper",
          p: 2,
          mb: 1,
        }}
      >
        <Typography variant="body1" sx={{ fontWeight: 500 }}>
          {content}
        </Typography>
      </Paper>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ textAlign: "right", display: "block" }}
      >
        {moment(timestamp).format("DD-MM-YYYY HH:mm")}
      </Typography>
    </Box>
  );
};

export default Question;
