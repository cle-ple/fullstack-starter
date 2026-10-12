export function FieldErrors({ messages }: { messages: string[] | undefined }) {
  return messages?.map((message) => (
    <p
      key={message}
      role="alert"
      className="text-sm font-normal text-red-600 dark:text-red-400"
    >
      {message}
    </p>
  ));
}
