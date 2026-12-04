/**
 * Mass label from the provenance recorded by the backend. Never claims "Measured" without evidence:
 * most archive masses of transiting planets come from a mass-radius relation, not a measurement.
 */
export const massLabel = (planet) => {
  switch (planet?.mass_source) {
    case 'measured':
      return 'Measured Mass';
    case 'archive_mr_relation':
      return 'Estimated Mass (archive mass-radius relation)';
    case 'chen_kipping_2017':
      return 'Estimated Mass (Chen & Kipping 2017)';
    default:
      if (planet?.mass_is_estimated === true) return 'Estimated Mass (mass-radius relation)';
      if (planet?.mass_is_estimated === false) return 'Measured Mass';
      return 'Mass (provenance not recorded)';
  }
};
