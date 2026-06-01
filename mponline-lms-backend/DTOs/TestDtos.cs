using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace mponline_lms_backend.DTOs
{
    public class SubmitTestRequest
    {
        [Required(ErrorMessage = "Answers list is required")]
        public List<AnswerItem> Answers { get; set; } = new List<AnswerItem>();
    }

    public class AnswerItem
    {
        [Required(ErrorMessage = "QuestionId is required")]
        public string QuestionId { get; set; } = string.Empty;

        [Required(ErrorMessage = "SelectedAnswer is required")]
        public string SelectedAnswer { get; set; } = string.Empty;
    }

    public class SubmitTestResponse
    {
        public bool Passed { get; set; }
        public int Score { get; set; }
        public int TotalQuestions { get; set; }
        public int PassingScore { get; set; }
    }

    public class VideoCompleteRequest
    {
        [Required(ErrorMessage = "Course ID is required")]
        public string CourseId { get; set; } = string.Empty;

        [Required(ErrorMessage = "Video ID is required")]
        public string VideoId { get; set; } = string.Empty;
    }
}
