import axios from "axios";
import { token, url as baseUrl } from "../api"
import moment from "moment";

export const calculate_age = (dob) => {
  if (dob !== null && dob != "") {
    //Check if the DOB is not null or empty
    const today = new Date();
    const dateParts = dob.split("-");
    const birthDate = new Date(dob);

    // get the day, month and year of today
    let todayMonth = today.getMonth();
    let todayYear = today.getFullYear();
    let todayDate = today.getDate();

    // get the day, month and year from date of birth
    let birthDateMonth = birthDate.getMonth();
    let birthDateYear = birthDate.getFullYear();
    let birthdateDate = birthDate.getDate();

    // substract birthdate year from today year  ie todayYear - birthdateYear which  will give  "AssumedAge" is the age  we assume the patient will clock this year

    let assumedAge = todayYear - birthDateYear;
    if (assumedAge > 0) {
      //Checking the month to confirm if the age has been cloocked

      let monthGap = todayMonth - birthDateMonth;

      // If 'monthGap'> 0, the age has been clocked, 'monthGap'< 0, the age has not been clocked, 'monthGap'= 0, we are in the month then check date to confirm clocked age

      if (monthGap > 0) {
        return assumedAge + " year(s)";
      } else if (monthGap < 0) {
        let confirmedAge = assumedAge - 1;
        return confirmedAge + " year(s)";
      } else if (monthGap === 0) {
        let dateGap = todayDate - birthdateDate;

        if (dateGap > 0) {
          return assumedAge + " year(s)";
        } else if (dateGap < 0) {
          let confirmedAge = assumedAge - 1;
          return confirmedAge + " year(s)";
        }
      }
    } else {
      let monthGap = todayMonth - birthDateMonth;
      let dateGap = todayDate - birthdateDate;

      let monthOld = monthGap > 0 ? monthGap : 0;
      let DayOld = dateGap > 0 ? dateGap : 0;

      let result = monthOld ? monthOld + "month(s)" : DayOld + "day(s)";
      return result;
    }
  }
};

export const calculate_age_to_number = (dob) => {
  if (dob !== null && dob != "") {
    //Check if the DOB is not null or empty
    const today = new Date();
    const dateParts = dob.split("-");
    const birthDate = new Date(dob);

    // get the day, month and year of today
    let todayMonth = today.getMonth();
    let todayYear = today.getFullYear();
    let todayDate = today.getDate();

    // get the day, month and year from date of birth
    let birthDateMonth = birthDate.getMonth();
    let birthDateYear = birthDate.getFullYear();
    let birthdateDate = birthDate.getDate();

    // substract birthdate year from today year  ie todayYear - birthdateYear which  will give  "AssumedAge" is the age  we assume the patient will clock this year

    let assumedAge = todayYear - birthDateYear;
    if (assumedAge > 0) {
      //Checking the month to confirm if the age has been cloocked

      let monthGap = todayMonth - birthDateMonth;

      // If 'monthGap'> 0, the age has been clocked, 'monthGap'< 0, the age has not been clocked, 'monthGap'= 0, we are in the month then check date to confirm clocked age

      if (monthGap > 0) {
        return assumedAge;
      } else if (monthGap < 0) {
        let confirmedAge = assumedAge - 1;
        return confirmedAge;
      } else if (monthGap === 0) {
        let dateGap = todayDate - birthdateDate;

        if (dateGap > 0) {
          return assumedAge;
        } else if (dateGap < 0) {
          let confirmedAge = assumedAge - 1;
          return confirmedAge;
        }
      }
    } else {
      return 0;
    }
  }
};



export
// BATCH API
 const GET_CODESETS_IN_BATCH = (...codes) => {

  // console.log("params GET_CODESETS_IN_BATCH",codes)
    const queryParams = codes.map(code => `codes=${encodeURIComponent(code)}`).join('&');

  try{
   const response =  axios
      .get(`${baseUrl}application-codesets/v2/codeSets?${queryParams}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        return response

  }catch(e){
    console.log(e)
  }


  };

// ============================================================================
// PMTCT: Age Calculation Utilities for PCR/Rapid Test Filtering & Validation
// ============================================================================

/**
 * Calculate infant age in weeks from date of birth to encounter date
 * @param {string|Date} dateOfBirth - Infant's date of birth
 * @param {string|Date} encounterDate - Current visit/encounter date
 * @returns {number} Age in weeks (with decimals)
 */
export const calculateInfantAgeInWeeks = (dateOfBirth, encounterDate) => {
  if (!dateOfBirth || !encounterDate) return 0;

  const dob = moment(dateOfBirth);
  const encounter = moment(encounterDate);

  if (!dob.isValid() || !encounter.isValid()) return 0;

  return encounter.diff(dob, 'weeks', true); // true = allow decimals
};

/**
 * Calculate infant age in months from date of birth to encounter date
 * @param {string|Date} dateOfBirth - Infant's date of birth
 * @param {string|Date} encounterDate - Current visit/encounter date
 * @returns {number} Age in months (with decimals)
 */
export const calculateInfantAgeInMonths = (dateOfBirth, encounterDate) => {
  if (!dateOfBirth || !encounterDate) return 0;

  const dob = moment(dateOfBirth);
  const encounter = moment(encounterDate);

  if (!dob.isValid() || !encounter.isValid()) return 0;

  return encounter.diff(dob, 'months', true);
};

/**
 * Filter PCR test types based on infant's age, test history, and rapid test results
 * Implements WHO PMTCT testing guidelines
 *
 * @param {Array} pcrList - Full list of PCR test types from codesets
 * @param {number} ageInWeeks - Infant age in weeks
 * @param {number} ageInMonths - Infant age in months
 * @param {Object} latestPCR - Latest PCR test result (if any)
 * @param {Object} latestRapidTest - Latest Rapid test result (if any)
 * @returns {Array} Filtered PCR options appropriate for infant's age and history
 */
export const filterPCRByAge = (pcrList, ageInWeeks, ageInMonths, latestPCR, latestRapidTest) => {
  if (!pcrList || pcrList.length === 0) return [];

  let filtered = [];

  // 1st PCR: 0-6 weeks OR any child without DNA PCR documented
  const firstPCR = pcrList.find(p => p.code === "INFANT_TESTING_PCR_1ST_PCR_4-6_WEEKS_OF_AGE_OR_1ST_CONTACT");
  if (firstPCR && (ageInWeeks <= 6 || !latestPCR || !latestPCR.testType)) {
    filtered.push(firstPCR);
  }

  // 2nd PCR: 4 weeks - 9 months
  const secondPCR = pcrList.find(p => p.code === "INFANT_TESTING_PCR_2ND_PCR_12_WEEKS_AFTER_CESSATION_OF_BREASTFEEDING_OR_AS_INDICATED");
  if (secondPCR && ageInWeeks >= 4 && ageInMonths <= 9) {
    filtered.push(secondPCR);
  }

  // 3rd PCR: ≥9 months - <18 months
  const thirdPCR = pcrList.find(p => p.code === "INFANT_TESTING_PCR_CONFIRMATORY_PCR___IF_PREVIOUS_TEST_POSITIVE");
  if (thirdPCR && ageInMonths >= 9 && ageInMonths < 18) {
    filtered.push(thirdPCR);
  }

  // 4th PCR: ≥9 months - <18 months (post-breastfeeding)
  const fourthPCR = pcrList.find(p => p.code === "INFANT_TESTING_PCR_4TH_PCR_(12_WEEKS_AFTER_CESSATION_OF_BREASTFEEDING_OR_AS_INDICATED)");
  if (fourthPCR && ageInMonths >= 9 && ageInMonths < 18) {
    filtered.push(fourthPCR);
  }

  // Confirmatory PCR: Only if previous PCR test was POSITIVE
  const confirmatoryPCR = pcrList.find(p => p.code === "INFANT_TESTING_PCR_CONFIRMATORY_PCR");
  if (confirmatoryPCR && latestPCR && latestPCR.results && latestPCR.results.includes("POSITIVE")) {
    // If any PCR is positive, ONLY show Confirmatory PCR
    return [confirmatoryPCR];
  }

  // Special case: Rapid test POSITIVE at 9+ months → Show 3rd PCR even if not in sequence
  if (latestRapidTest && latestRapidTest.result && latestRapidTest.result.includes("POSITIVE") && ageInMonths >= 9) {
    if (thirdPCR && !filtered.some(p => p.code === thirdPCR.code)) {
      filtered.push(thirdPCR);
    }
  }

  return filtered;
};

/**
 * Filter Rapid Antibody test options based on infant's age (hard filter)
 * Rapid tests are only appropriate at specific ages per WHO guidelines
 *
 * @param {number} ageInMonths - Infant age in months
 * @param {Object} latestRapidTest - Latest Rapid test (if any)
 * @returns {Array} Available Rapid test options
 */
export const filterRapidTestByAge = (ageInMonths, latestRapidTest) => {
  let options = [];

  // 1st Rapid: ≥9 months - <18 months
  if (ageInMonths >= 9 && ageInMonths < 18) {
    if (!latestRapidTest || !latestRapidTest.rapidTestType) {
      options.push({ value: "First Rapid Antibody", label: "First Rapid Antibody" });
    }
  }

  // 2nd Rapid: ≥18 months
  if (ageInMonths >= 18) {
    // Always show 1st Rapid for reference even if already done
    if (latestRapidTest && latestRapidTest.rapidTestType) {
      options.push({ value: "First Rapid Antibody", label: "First Rapid Antibody (done)" });
    }
    options.push({ value: "Second Rapid Antibody", label: "Second Rapid Antibody" });
  }

  return options;
};

/**
 * Validate PCR selection against infant's age
 * Returns warning message if selection is outside recommended age range (soft validation)
 *
 * @param {string} selectedPCRCode - Selected PCR test code
 * @param {number} ageInWeeks - Infant age in weeks
 * @param {number} ageInMonths - Infant age in months
 * @returns {string|null} Warning message if out of range, null otherwise
 */
export const validatePCRSelection = (selectedPCRCode, ageInWeeks, ageInMonths) => {
  if (!selectedPCRCode) return null;

  let warning = null;

  // 1st PCR: Recommended 0-6 weeks
  if (selectedPCRCode === "INFANT_TESTING_PCR_1ST_PCR_4-6_WEEKS_OF_AGE_OR_1ST_CONTACT") {
    if (ageInWeeks > 6) {
      warning = `Child's age (${ageInWeeks.toFixed(1)} weeks / ${ageInMonths.toFixed(1)} months) exceeds recommended range for 1st PCR (0-6 weeks). Confirm documentation?`;
    }
  }

  // 2nd PCR: Recommended 4 weeks - 9 months
  if (selectedPCRCode === "INFANT_TESTING_PCR_2ND_PCR_12_WEEKS_AFTER_CESSATION_OF_BREASTFEEDING_OR_AS_INDICATED") {
    if (ageInWeeks < 4) {
      warning = `Child's age (${ageInWeeks.toFixed(1)} weeks) is below recommended range for 2nd PCR (4 weeks - 9 months). Confirm documentation?`;
    } else if (ageInMonths > 9) {
      warning = `Child's age (${ageInMonths.toFixed(1)} months) exceeds recommended range for 2nd PCR (4 weeks - 9 months). Confirm documentation?`;
    }
  }

  // 3rd PCR: Recommended ≥9 months - <18 months
  if (selectedPCRCode === "INFANT_TESTING_PCR_CONFIRMATORY_PCR___IF_PREVIOUS_TEST_POSITIVE") {
    if (ageInMonths < 9) {
      warning = `Child's age (${ageInMonths.toFixed(1)} months) is below recommended range for 3rd PCR (9-18 months). Confirm documentation?`;
    } else if (ageInMonths >= 18) {
      warning = `Child's age (${ageInMonths.toFixed(1)} months) exceeds recommended range for 3rd PCR (9-18 months). Confirm documentation?`;
    }
  }

  // 4th PCR: Recommended ≥9 months - <18 months
  if (selectedPCRCode === "INFANT_TESTING_PCR_4TH_PCR_(12_WEEKS_AFTER_CESSATION_OF_BREASTFEEDING_OR_AS_INDICATED)") {
    if (ageInMonths < 9) {
      warning = `Child's age (${ageInMonths.toFixed(1)} months) is below recommended range for 4th PCR (9-18 months). Confirm documentation?`;
    } else if (ageInMonths >= 18) {
      warning = `Child's age (${ageInMonths.toFixed(1)} months) exceeds recommended range for 4th PCR (9-18 months). Confirm documentation?`;
    }
  }

  return warning;
};

/**
 * Check if Rapid Antibody test is age-appropriate
 * @param {number} ageInMonths - Infant age in months
 * @returns {Object} { isEligible: boolean, message: string }
 */
export const validateRapidTestEligibility = (ageInMonths) => {
  if (ageInMonths < 9) {
    return {
      isEligible: false,
      message: `Rapid Antibody Test is only available for infants ≥9 months old. This infant is ${ageInMonths.toFixed(1)} months old.`
    };
  }

  return {
    isEligible: true,
    message: `Infant (${ageInMonths.toFixed(1)} months) is eligible for Rapid Antibody Testing.`
  };
};
