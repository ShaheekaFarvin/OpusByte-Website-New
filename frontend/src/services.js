export function serviceDetail(service) {
  return { ...service, badge: `Service ${service.num}` };
}
