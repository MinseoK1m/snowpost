export function isDelivered(deliverAt: string): boolean {
  return Date.now() >= new Date(deliverAt).getTime();
}

export function deliveryLabel(deliverAt: string): string {
  const d = new Date(deliverAt);
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "long",
    day: "numeric",
  }).format(d);
}
