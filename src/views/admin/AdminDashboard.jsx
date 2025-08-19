// src/views/admin/AdminDashboard.jsx
import React, { useEffect, useState } from 'react';
import { MdCurrencyExchange, MdNotifications, MdAssignment, MdBusiness, MdExpandMore, MdOutlineMail } from "react-icons/md";
import { FaUsers, FaRegCommentDots, FaSearch, FaChartLine, FaChevronRight } from "react-icons/fa";
import { FaCartShopping, FaCog } from "react-icons/fa6";
import Chart from 'react-apexcharts';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

// --- Import the thunks you already have in your store ---
// Adjust import paths if your file locations differ:
import { get_cases } from '../../store/Reducers/casesReducer';
import { get_alerts } from '../../store/Reducers/alertReducer';
import { get_current_requests } from '../../store/Reducers/currentRequestsReducer';
import { get_pending_report } from '../../store/Reducers/pendingEventsReducer';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const dispatch = useDispatch();

    // Fetch data from Redux slices (safe fallbacks)
    const casesState = useSelector(s => s.cases || {});
    const alertState = useSelector(s => s.alert || {});
    const currentState = useSelector(s => s.currentRequests || {});
    const pendingState = useSelector(s => s.pendingEvents || {});

    // choose what fields hold totals in your reducers:
    const totalCases = (casesState.kpis && Number(casesState.kpis.totalReviewed)) || 0;
    const casesLoading = !!casesState.loading;

    // alerts: reducer shape varies in your project; try multiple fallbacks:
    const totalAlerts = Number(
      alertState.totalAlerts ?? // if you store aggregate there
      alertState.pagination?.totalItems ?? // if paginated endpoint returned pagination.totalItems
      (Array.isArray(alertState.list) ? alertState.list.length : 0) // last fallback
    );
    const alertsLoading = !!alertState.loading;

    // current requests
    const totalCurrent = Number(currentState.totalCurrent ?? 0);
    const currentLoading = !!currentState.loading;

    // pending requests (aggregate pending-report)
    const totalPending = Number(pendingState.totalPending ?? 0);
    const pendingLoading = !!pendingState.loading;

    // dispatch the fetches on mount
    useEffect(() => {
      // get_cases returns kpis inside payload — request a small page to get KPIs
      dispatch(get_cases({ page: 1, perPage: 1, searchValue: "" }));

      // fetch alerts (this thunk in your code expects page/perPage/searchValue usually;
      // many projects also support calling it without args to return aggregate; safe to call with defaults)
      try {
        dispatch(get_alerts({ page: 1, perPage: 1, searchValue: "" }));
      } catch (e) { /* ignore */ }

      // current requests aggregate
      dispatch(get_current_requests());

      // pending report aggregate
      dispatch(get_pending_report());
    }, [dispatch]);

    // chart state left unchanged from your original file
    const state = {
        series: [
            {
                name: "Current",
                data: [23, 34, 45, 56, 76, 34, 23, 76, 87, 78, 34, 45]
            },
            {
                name: "Pending",
                data: [67, 39, 45, 56, 90, 56, 23, 56, 87, 78, 67, 78]
            },
            {
                name: "Rejected",
                data: [34, 39, 56, 56, 80, 67, 23, 56, 98, 78, 45, 56]
            },
        ],
        options: {
            colors: ['#4c7fe2', '#f6c23e', '#e74a3b'],
            chart: {
                type: 'bar',
                height: 350,
                stacked: true,
                toolbar: {
                    show: true
                },
                zoom: {
                    enabled: true
                },
                background: 'transparent',
                foreColor: '#4b5563'
            },
            plotOptions: {
                bar: {
                    horizontal: false,
                    borderRadius: 8,
                    columnWidth: '55%',
                    endingShape: 'rounded'
                },
            },
            dataLabels: {
                enabled: false
            },
            stroke: {
                show: true,
                width: 2,
                colors: ['transparent']
            },
            xaxis: {
                categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                axisBorder: {
                    show: true,
                    color: '#e5e7eb'
                },
                axisTicks: {
                    show: true,
                    color: '#e5e7eb'
                }
            },
            yaxis: {
                title: {
                    text: 'Cases',
                    style: {
                        color: '#4b5563'
                    }
                },
                labels: {
                    style: {
                        colors: '#4b5563'
                    }
                }
            },
            fill: {
                opacity: 1
            },
            tooltip: {
                theme: 'light',
                y: {
                    formatter: function (val) {
                        return val + " cases"
                    }
                }
            },
            grid: {
                borderColor: '#e5e7eb',
                strokeDashArray: 4
            },
            legend: {
                position: 'top',
                horizontalAlign: 'right',
                labels: {
                    colors: '#4b5563'
                }
            },
            responsive: [{
                breakpoint: 768,
                options: {
                    plotOptions: {
                        bar: {
                            horizontal: true
                        }
                    },
                    chart: {
                        height: "550px"
                    }
                }
            }]
        }
    };

    // show combined loading if any main metric is loading
    const anyLoading = casesLoading || alertsLoading || currentLoading || pendingLoading;

    return (
        <div className='px-4 md:px-8 py-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen'>
            {/* ... header, nav and chart left unchanged ... */}
            <div className='flex justify-between items-center mb-8 relative'>
                <div className='absolute -top-6 -left-6 w-40 h-40 bg-blue-100 rounded-full blur-3xl'></div>
                <div className='flex items-center space-x-4 z-10'>
                    <div className='bg-gradient-to-r from-blue-600 to-indigo-700 w-12 h-12 rounded-xl flex items-center justify-center shadow-md'>
                        <FaChartLine className='text-xl text-white' />
                    </div>
                    <div>
                        <h1 className='text-2xl md:text-3xl font-bold text-gray-800'>Command Center</h1>
                        <p className='text-blue-600 text-sm'>Administrator: Front</p>
                    </div>
                </div>
                <div className='flex items-center space-x-4 z-10'>
                    <div className='relative'>
                        <div className='flex items-center bg-white border border-gray-200 rounded-xl px-4 py-2 shadow-sm'>
                            <FaSearch className='text-gray-400 mr-2' />
                            <input 
                                type="text" 
                                placeholder='Search...' 
                                className='bg-transparent outline-none text-gray-700 placeholder-gray-400 w-40'
                            />
                        </div>
                    </div>
                    
                    <div className='relative'>
                        <button 
                            onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                            className='bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 p-3 rounded-xl shadow-sm transition duration-300 flex items-center'
                        >
                            <MdNotifications className='text-xl' />
                            <span className='absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center'>
                              { totalAlerts > 0 ? totalAlerts : 0 }
                            </span>
                        </button>
                    </div>
                    
                    <div className='flex items-center space-x-3 bg-white border border-gray-200 rounded-xl px-4 py-2 cursor-pointer hover:bg-gray-50 transition duration-300 shadow-sm'>
                        <div className='w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center'>
                            <span className='text-white font-bold text-sm'>A</span>
                        </div>
                        <div>
                            <p className='text-gray-800 text-sm font-medium'>Admin (75)</p>
                        </div>
                        <MdExpandMore className='text-gray-500' />
                    </div>
                </div>
            </div>

            {/* Navigation Tabs (unchanged) */}
            <div className='flex flex-wrap mb-8 border-b border-gray-200'>
                {['OVERVIEW', 'CASES', 'MONITORING', 'RESOURCES', 'LOCATIONS', 'REQUESTS', 'ADMINISTRATION'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab.toLowerCase())}
                        className={`px-4 py-3 font-medium text-sm transition-all duration-300 relative ${
                            activeTab === tab.toLowerCase() 
                                ? 'text-blue-600' 
                                : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        {tab}
                        {activeTab === tab.toLowerCase() && (
                            <div className='absolute bottom-0 left-0 w-full h-0.5 bg-blue-500 rounded-t-full'></div>
                        )}
                    </button>
                ))}
            </div>

            {/* Stats Cards: use dynamic values */}
            <div className='w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
                <div className='bg-white border border-gray-200 rounded-2xl shadow-sm p-5 transform hover:scale-[1.02] transition duration-300 hover:shadow-md hover:border-blue-200'>
                    <div className='flex justify-between items-center'>
                        <div>
                            <h2 className='text-3xl font-bold text-gray-800'>{ anyLoading ? '—' : totalCases }</h2>
                            <p className='text-gray-500 mt-1'>Total Cases</p>
                        </div>
                        <div className='w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center'>
                            <MdCurrencyExchange className='text-2xl text-blue-600' />
                        </div>
                    </div>
                </div>

                <div className='bg-white border border-gray-200 rounded-2xl shadow-sm p-5 transform hover:scale-[1.02] transition duration-300 hover:shadow-md hover:border-amber-200'>
                    <div className='flex justify-between items-center'>
                        <div>
                            <h2 className='text-3xl font-bold text-gray-800'>{ alertsLoading ? '—' : totalAlerts }</h2>
                            <p className='text-gray-500 mt-1'>Alerts</p>
                        </div>
                        <div className='w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center'>
                            <MdNotifications className='text-2xl text-amber-600' />
                        </div>
                    </div>
                </div>

                <div className='bg-white border border-gray-200 rounded-2xl shadow-sm p-5 transform hover:scale-[1.02] transition duration-300 hover:shadow-md hover:border-emerald-200'>
                    <div className='flex justify-between items-center'>
                        <div>
                            <h2 className='text-3xl font-bold text-gray-800'>{ currentLoading ? '—' : totalCurrent }</h2>
                            <p className='text-gray-500 mt-1'>Current Request</p>
                        </div>
                        <div className='w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center'>
                            <MdAssignment className='text-2xl text-emerald-600' />
                        </div>
                    </div>
                </div>

                <div className='bg-white border border-gray-200 rounded-2xl shadow-sm p-5 transform hover:scale-[1.02] transition duration-300 hover:shadow-md hover:border-cyan-200'>
                    <div className='flex justify-between items-center'>
                        <div>
                            <h2 className='text-3xl font-bold text-gray-800'>{ pendingLoading ? '—' : totalPending }</h2>
                            <p className='text-gray-500 mt-1'>Pending Requests</p>
                        </div>
                        <div className='w-12 h-12 rounded-xl bg-cyan-100 flex items-center justify-center'>
                            <MdBusiness className='text-2xl text-cyan-600' />
                        </div>
                    </div>
                </div>
            </div>

            {/* rest of the dashboard (charts/messages/table) left unchanged — paste back your original content */}
            <div className='grid grid-cols-1 lg:grid-cols-7 gap-6 mb-8'>
              {/* left chart and messages area unchanged — keep your original JSX here */}
              <div className='lg:col-span-4 bg-white border border-gray-200 rounded-2xl shadow-sm p-6'>
                <div className='flex justify-between items-center mb-6'>
                  <div className='flex items-center'>
                    <div className='w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center mr-3'>
                        <FaChartLine className='text-blue-600' />
                    </div>
                    <h2 className='text-xl font-semibold text-gray-800'>Monthly Case Analysis</h2>
                  </div>
                  <div className='flex space-x-2'>
                    <button className={`px-3 py-1 rounded-lg text-sm transition duration-300 ${activeTab === 'monthly' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>Monthly</button>
                    <button className={`px-3 py-1 rounded-lg text-sm transition duration-300 ${activeTab === 'quarterly' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>Quarterly</button>
                    <button className={`px-3 py-1 rounded-lg text-sm transition duration-300 ${activeTab === 'yearly' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>Yearly</button>
                  </div>
                </div>
                <Chart options={state.options} series={state.series} type='bar' height={350} />
              </div>

              <div className='lg:col-span-3 bg-white border border-gray-200 rounded-2xl shadow-sm p-6'>
                <div className='flex justify-between items-center mb-6'>
                  <div className='flex items-center'>
                    <div className='w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center mr-3'>
                        <FaRegCommentDots className='text-indigo-600' />
                    </div>
                    <h2 className='text-xl font-semibold text-gray-800'>Recent Messages</h2>
                  </div>
                  <Link className='text-blue-600 hover:text-blue-700 text-sm font-medium transition duration-300 flex items-center'>
                      View All <FaChevronRight className='ml-1 text-xs' />
                  </Link>
                </div>
                <div className='space-y-4'>
                  {[1,2,3].map(item => (
                    <div key={item} className='bg-white border border-gray-200 hover:border-blue-300 rounded-2xl p-4 transition duration-300 group shadow-sm hover:shadow-md'>
                      <div className='flex items-start'>
                        <div className='flex-shrink-0'>
                          <div className='w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center shadow-sm'>
                              <span className='text-white font-medium'>A</span>
                          </div>
                        </div>
                        <div className='ml-4 flex-1'>
                          <div className='flex justify-between items-start'>
                            <div>
                              <h3 className='text-gray-800 font-medium'>Admin</h3>
                              <span className='text-xs text-amber-500 font-medium'>Pending</span>
                            </div>
                            <span className='text-gray-500 text-sm'>2 days ago</span>
                          </div>
                          <div className='mt-2'>
                            <p className='text-gray-600 group-hover:text-gray-800 transition-colors duration-300'>New updates regarding the regional office expansion project</p>
                          </div>
                          <div className='mt-3 flex space-x-3'>
                            <button className='text-blue-600 hover:text-blue-700 flex items-center text-sm transition duration-300'>
                              <MdOutlineMail className='mr-1' />
                              Reply
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Queues table — keep original markup */}
            {/* ... your table & footer ... */}

            <div className='mt-8 text-center text-gray-500 text-sm'>
                <p>
                    © {new Date().getFullYear()} Command Center. All rights reserved.
                </p>
            </div>
        </div>
    );
};

export default AdminDashboard;
