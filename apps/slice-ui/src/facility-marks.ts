/** needs-and-mood §8: each public building's colour and sign, drawn in a 24 by 24 box. The map key repeats them. */
export const FACILITY_MARK: Readonly<Record<string, { color: string; sign: string }>> = {
  clinic: { color: '#b3372c', sign: 'M10 6H14V10H18V14H14V18H10V14H6V10H10Z' },
  hospital: { color: '#b3372c', sign: 'M3 3H21V21H3ZM10 6V10H6V14H10V18H14V14H18V10H14V6Z' },
  school: { color: '#2c6285', sign: 'M12 5L22 10L12 15L2 10ZM6 13.5L12 16.5L18 13.5V17L12 20L6 17Z' },
  library: { color: '#76508c', sign: 'M3 6L11 8V19L3 17ZM21 6L13 8V19L21 17Z' },
  cultural_centre: { color: '#76508c', sign: 'M12 3L21 8V10H3V8ZM5 11H8V18H5ZM10.5 11H13.5V18H10.5ZM16 11H19V18H16ZM3 19H21V21H3Z' },
  police_station: { color: '#12807a', sign: 'M12 2L21 5V11C21 16.5 17 20.5 12 22C7 20.5 3 16.5 3 11V5ZM12 6.5L10.7 10.2H6.8L10 12.5L8.8 16.2L12 13.9L15.2 16.2L14 12.5L17.2 10.2H13.3Z' },
  park: { color: '#5b7d38', sign: 'M12 3L18 11H15L20 17H13.2V21H10.8V17H4L9 11H6Z' },
};
