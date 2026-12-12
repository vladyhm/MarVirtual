SET NOCOUNT ON;
DECLARE @OperationId uniqueidentifier=CONVERT(uniqueidentifier,'__OPERATION_ID__');
DECLARE @ConversationId uniqueidentifier=CONVERT(uniqueidentifier,'__CONVERSATION_ID__');
DECLARE @ViewId uniqueidentifier=CONVERT(uniqueidentifier,'__VIEW_ID__');
WITH ExactOperation AS
(
    SELECT OperationId, ConversationId, ViewId, Status, CurrentStep, ResultScreenId
    FROM MARVIRTUAL.ScreenRegistrationOperations
    WHERE OperationId=@OperationId AND ConversationId=@ConversationId AND ViewId=@ViewId
)
SELECT COUNT_BIG(*) AS OperationCount,
  COALESCE(MAX(Status),'') AS Status,
  COALESCE(MAX(CurrentStep),'') AS CurrentStep,
  COALESCE(MAX(CONVERT(varchar(36),ResultScreenId)),'') AS ResultScreenId,
  COUNT_BIG(screen.Id) AS RelatedScreenCount,
  (SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatConversations AS conversation
   INNER JOIN ExactOperation AS exact ON exact.ConversationId=conversation.ConversationId) AS ConversationCount,
  (SELECT COUNT_BIG(*) FROM MARVIRTUAL.ChatMessages AS message
   INNER JOIN ExactOperation AS exact ON exact.ConversationId=message.ConversationId) AS MessageCount
FROM ExactOperation AS exact
LEFT JOIN security.Screens AS screen ON screen.Id=exact.ResultScreenId;
