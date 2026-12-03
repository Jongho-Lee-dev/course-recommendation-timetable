export type Notice = {
  id: number;
  category: string;
  title: string;
  date: string;
  important?: boolean;
  body: string;
};
