import authReducer from "./Reducers/authReducer";
import casesReducer from "./Reducers/casesReducer";
import officesReducer from "./Reducers/officesReducer";
import caseRejectionsReducer from "./Reducers/caseRejectionsReducer";
import alertReducer from "./Reducers/alertReducer";
import teamsReducer from "./Reducers/teamsReducer";
import systemEventsSlice from "./Reducers/systemEventsReducer";
import pendingEventsSlice from "./Reducers/pendingEventsReducer";
import currentRequestReducer from "./Reducers/currentRequestsReducer";
import teamEventsSlice from "./Reducers/teamEventsReducer";
import rejectionReasonsSlice from "./Reducers/rejectionReasonsReducer";

const rootReducer = {
    auth: authReducer,
    cases : casesReducer,
    offices: officesReducer,
    caseRejections: caseRejectionsReducer,
    alert: alertReducer,
    teams: teamsReducer,
    systemEvents : systemEventsSlice,
    pendingEvents : pendingEventsSlice,
    currentRequests : currentRequestReducer,
    teamEvents: teamEventsSlice,
    rejectionReasons : rejectionReasonsSlice
    
}
export default rootReducer;