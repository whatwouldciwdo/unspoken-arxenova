export function useSiteData() {
  const data = useState<any>("mosby-site-data", () => null);

  async function fetchSiteData(force = false) {
    if (data.value && !force) return data.value;
    const res = await $fetch("/api/site");
    data.value = res;
    return res;
  }

  return {
    data,
    fetchSiteData,
  };
}
