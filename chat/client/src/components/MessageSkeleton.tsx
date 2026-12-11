const MessageSkeleton = ({ isMine }: { isMine: boolean }) => (
  <div
    className={`flex w-full animate-pulse ${isMine ? "justify-end" : "justify-start"}`}
  >
    <div className="w-[60%] space-y-2">
      <div
        className={`h-2 w-20 bg-white/5 rounded ${isMine ? "ml-auto" : ""}`}
      />
      <div
        className={`h-12 w-full bg-white/10 rounded-2xl ${isMine ? "rounded-tr-none" : "rounded-tl-none"}`}
      />
    </div>
  </div>
);

export default MessageSkeleton;
