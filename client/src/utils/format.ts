const formatMonth = (month: string): string => {
  const [year, value] = month.split("-");

  return `${value}/${year}`;
};

const formatDateTime = (value: string): string =>
  new Date(value).toLocaleString("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
  });

export { formatDateTime, formatMonth };
