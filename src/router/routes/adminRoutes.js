import { lazy } from "react";
import Users from "../../views/admin/user/Users";
import UserDetails from "../../views/admin/user/ViewUser";
import EditUser from "../../views/admin/user/EditUser";
import Cases from "../../views/admin/cases/Cases";
import RejectionsList from "../../views/admin/cases/RejectionsList";
import Alerts from "../../views/admin/alerts/Alerts";
import Teams from "../../views/admin/teams/Teams";
import System from "../../views/admin/system/System";
import Offices from "../../views/admin/offices/Offices";
import PendingEvents from "../../views/admin/pending/PendingEvents";
import CurrentRequests from "../../views/admin/current/CurrentRequests";
import TeamEvents from "../../views/admin/teams/TeamEvents";
import EditOffice from "../../views/admin/offices/EditOffice";
import { RejectionReasonsList, EditRejectionReason } from "../../views/admin/rejections/RejectionReasons";
import MyProfile from "../../views/admin/account/MyProfile";
const AdminDashboard = lazy(() => import('../../views/admin/AdminDashboard'))


export const adminRoutes = [
    {
        path: '/admin/dashboard',
        element: <AdminDashboard />,
        role: 'admin'
    },

    // Case Routes
    {
        path: '/admin/dashboard/cases',
        element: <Cases />,
        role: 'admin'
    },

    // Cases Rejection

    {
        path: '/admin/dashboard/cases-rejection',
        element: <RejectionsList />,
        role: 'admin'
    },

    // in your React router config
    {
    path: "/admin/dashboard/rejections/reasons",
    element: <RejectionReasonsList />,
    role: "admin"
    },

    {
    path: "/admin/dashboard/rejections/reasons/:id/edit",
    element: <EditRejectionReason />,
    role: "admin"
    },
    
    {
    path: "/admin/dashboard/rejections/reasons/new",
    element: <EditRejectionReason />,
    role: "admin"
    },



    // Alert Rejection
    {
        path: '/admin/dashboard/alerts',
        element: <Alerts />,
        role: 'admin'
    },


    // Medical Workforce
    {
        path: '/admin/dashboard/teams',
        element: <Teams />,
        role: 'admin'
    },

    {
        path: '/admin/dashboard/medical-workforce',
        element: <TeamEvents />,
        role: 'admin'
    },

    // in your adminRoutes.js


    {
        path: '/admin/dashboard/medical-care-unit', 
        element: <System />,
        role: 'admin'
    },


    // Regional Team 
    {
        path: '/admin/dashboard/regional-offices',
        element: <Offices />,
        role: 'admin'
    },

    {
        path: '/admin/dashboard/offices/office-edit/:id',
        element: <EditOffice/>,
        role: 'admin'
    },

    // PendingRequest
    {
        path: '/admin/dashboard/pending-requests',
        element: <PendingEvents />,
        role: 'admin'
    },


    // CurrentRequest
    {
    path: '/admin/dashboard/current-requests',
    element: <CurrentRequests/>,
    role: 'admin'
    },



    {
    path: '/admin/dashboard/profile',
    element: <MyProfile/>,
    role: 'admin'
    },


    //User Routes
    {
        path: '/admin/dashboard/users',
        element: <Users/>,
        role: 'admin'
    },

    {
        path: '/admin/dashboard/users/view/:Id',
        element: <UserDetails/>,
        role: 'admin'
    },

    {
        path: '/admin/dashboard/users/edit/:Id',
        element: <EditUser />,
        role: 'admin'
    },



]