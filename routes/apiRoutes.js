const express = require("express");
const router = express.Router();

const patientController = require("../backend/controllers/patientController");
const genericController = require("../backend/controllers/genericController");

router.get("/basic-medical", patientController.getBasicMedical);
router.post("/basic-medical", patientController.saveBasicMedical);

router.get("/patient-profiles", genericController.list("patient_profiles"));
router.post("/patient-profile", genericController.create("patient_profiles",["name"]));

router.get("/clinical-visits", genericController.list("clinical_visits"));
router.post("/clinical-visits", genericController.create("clinical_visits",["date","diagnosis"]));

router.get("/appointments", genericController.list("appointments"));
router.post("/appointments", genericController.create("appointments",["name","type"]));

router.get("/doctors", genericController.list("doctors"));
router.post("/doctors", genericController.create("doctors",["name","speciality","availability"]));

router.get("/nursing-staff", genericController.list("nursing_staff"));
router.post("/nursing-staff", genericController.create("nursing_staff",["name","shift","status"]));

router.get("/lab-technicians", genericController.list("lab_technicians"));
router.post("/lab-technicians", genericController.create("lab_technicians",["name","shift","availability"]));

router.get("/lab-tests", genericController.list("lab_tests"));
router.post("/lab-tests", genericController.create("lab_tests",["patient","test","status"]));

router.get("/operations", genericController.list("operations"));
router.post("/operations", genericController.create("operations",["patient","procedure","status","doctor","nurse"]));

router.get("/reports", genericController.list("reports"));
router.post("/reports", genericController.create("reports",["patient","report","date"]));

module.exports = router;