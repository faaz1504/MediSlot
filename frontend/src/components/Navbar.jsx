import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, HeartPulse, Menu, X } from "lucide-react";
import "./Navbar.css";
import { useDispatch, useSelector } from "react-redux";
import api from "../services/api";
import { logout } from "../redux/slices/authSlice";

const supportsPopover =
  typeof HTMLElement !== "undefined" &&
  Object.hasOwn(HTMLElement.prototype, "popover");

function Navbar() {

  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const {user, isAuthenticated} = useSelector((state) => state.auth);

  const { pathname } = useLocation();
  const headerRef = useRef(null);
  const innerRef = useRef(null);
  const menuRef = useRef(null);
  const collapsedWidthRef = useRef(0);
  const [isWide, setIsWide] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const isPathActive = (path) => {
    if (path === "/") return pathname === "/";
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  useLayoutEffect(() => {
    const header = headerRef.current;
    const inner = innerRef.current;
    const menu = menuRef.current;
    if (!header || !inner || !menu) return;

    let rafId = 0;
    let isCleanedUp = false;

    const measure = () => {
      if (isCleanedUp) return;
      const wasOpen =
        supportsPopover && menu.matches(":popover-open");

      header.classList.add("is-measuring", "is-wide");
      menu.removeAttribute("popover");
      menu.hidden = false;

      const fits = inner.scrollWidth <= inner.clientWidth;

      if (fits) {
        setIsWide(true);
        setIsMenuOpen(false);
        collapsedWidthRef.current = 0;
      } else {
        header.classList.remove("is-wide");
        setIsWide(false);
        collapsedWidthRef.current = header.clientWidth;

        if (supportsPopover) {
          menu.setAttribute("popover", "auto");
          if (wasOpen) {
            menu.showPopover();
            setIsMenuOpen(true);
          }
        } else {
          menu.hidden = !wasOpen;
        }
      }

      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (!isCleanedUp) {
          header.classList.remove("is-measuring");
        }
      });
    };

    measure();

    const observer = new ResizeObserver(() => {
      if (header.classList.contains("is-wide")) {
        measure();
      } else if (header.clientWidth > collapsedWidthRef.current) {
        measure();
      } else {
        collapsedWidthRef.current = header.clientWidth;
      }
    });

    observer.observe(header);
    observer.observe(menu);

    document.fonts?.ready?.then(() => {
      measure();
    });

    return () => {
      isCleanedUp = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu || !supportsPopover) return;

    const handleToggle = (event) => {
      setIsMenuOpen(event.newState === "open");
    };

    menu.addEventListener("toggle", handleToggle);
    return () => menu.removeEventListener("toggle", handleToggle);
  }, []);

  useEffect(() => {
    if (isWide || supportsPopover) return;
    menuRef.current.hidden = !isMenuOpen;
  }, [isWide, isMenuOpen]);

  const closeCollapsedMenu = () => {
    if (isWide) return;
    const menu = menuRef.current;
    if (supportsPopover && menu?.matches(":popover-open")) {
      menu.hidePopover();
    } else {
      setIsMenuOpen(false);
    }
  };

    //logout fn..
const handleLogout = async() => {

    try {

          await api.post("/user/logout");
        
          navigate("/",{replace:true});

          dispatch(logout());

          closeCollapsedMenu();

          

      } catch(error) {
          console.error(error);
      }

  }

  return (
    <header
      ref={headerRef}
      className={`medislot-header ${isWide ? "is-wide" : ""}`}
    >
      <div ref={innerRef} className="medislot-header-inner">
        {/* MediSlot Brand */}
        <Link
          to="/"
          onClick={closeCollapsedMenu}
          className="group inline-flex items-center gap-2.5 rounded-xl py-1 transition-opacity duration-150 hover:opacity-95"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-teal-600 text-white shadow-sm shadow-blue-600/20 transition-transform duration-200 group-hover:scale-105 group-hover:shadow-md group-hover:shadow-teal-600/20"
          >
            <HeartPulse className="h-5 w-5 stroke-[2.2]" />
          </span>
          <span className="text-[1.375rem] font-extrabold tracking-tight text-slate-900">
            Medi<span className="text-blue-600">Slot</span>
          </span>
        </Link>

        {/* Primary Site Navigation */}
        <nav className="medislot-nav" aria-label="Primary">
          <button
            type="button"
            className="medislot-menu-btn inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-xs transition-colors duration-150 hover:border-teal-300 hover:bg-teal-50/70 hover:text-teal-800"
            popoverTarget={supportsPopover ? "medislot-nav-menu" : undefined}
            popoverTargetAction={supportsPopover ? "toggle" : undefined}
            aria-controls="medislot-nav-menu"
            aria-expanded={isMenuOpen}
            onClick={
              !supportsPopover
                ? () => setIsMenuOpen((prev) => !prev)
                : undefined
            }
          >
            {isMenuOpen ? (
              <X className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
            )}
            <span>Menu</span>
          </button>

          <ul ref={menuRef} id="medislot-nav-menu" className="medislot-menu">
            
            {!isAuthenticated && (

                <>

                    <li className="medislot-nav-start">
                        <Link
                            to="/"
                            onClick={closeCollapsedMenu}
                            aria-current={isPathActive("/") ? "page" : undefined}
                            className="medislot-nav-link rounded-xl border border-transparent px-3.5 py-2 text-[15px] font-medium text-slate-600 transition-colors duration-150 hover:bg-blue-50/70 hover:text-blue-700"
                        >
                            Home
                        </Link>
                    </li>

                    {(!isAuthenticated || user?.role === "patient") && (
                <>
                    <li>
                        <Link
                            to="/doctors"
                            onClick={closeCollapsedMenu}
                            aria-current={isPathActive("/doctors") ? "page" : undefined}
                            className="medislot-nav-link rounded-xl border border-transparent px-3.5 py-2 text-[15px] font-medium text-slate-600 transition-colors duration-150 hover:bg-blue-50/70 hover:text-blue-700"
                        >
                            Find Doctors
                        </Link>
                    </li>

                    <li>
                        <Link
                            to="/departments"
                            onClick={closeCollapsedMenu}
                            aria-current={isPathActive("/departments") ? "page" : undefined}
                            className="medislot-nav-link rounded-xl border border-transparent px-3.5 py-2 text-[15px] font-medium text-slate-600 transition-colors duration-150 hover:bg-blue-50/70 hover:text-blue-700"
                        >
                            Departments
                        </Link>
                    </li>
                </>
            )}

                </>

            )}  

            {/* patient navbar */}

            {isAuthenticated && user?.role === "patient" && (

                  <li>
                      <Link
                          to="/patient/dashboard"
                          onClick={closeCollapsedMenu}
                          aria-current={isPathActive("/patient/dashboard") ? "page" : undefined}
                          className="medislot-nav-link rounded-xl border border-transparent px-3.5 py-2 text-[15px] font-medium text-slate-600 transition-colors duration-150 hover:bg-blue-50/70 hover:text-blue-700"
                      >
                          Dashboard
                      </Link>
                  </li>

              )}

              {isAuthenticated && user?.role === "patient" && (

                <li>
                    <Link
                            to="/doctors"
                            onClick={closeCollapsedMenu}
                            aria-current={isPathActive("/doctors") ? "page" : undefined}
                            className="medislot-nav-link rounded-xl border border-transparent px-3.5 py-2 text-[15px] font-medium text-slate-600 transition-colors duration-150 hover:bg-blue-50/70 hover:text-blue-700"
                        >
                            Find Doctors
                        </Link>
                    
                </li>
                

            )}
              
            {isAuthenticated && user?.role === "patient" && (

                <li>
                    <Link
                        to="/appointments"
                        onClick={closeCollapsedMenu}
                        aria-current={isPathActive("/appointments") ? "page" : undefined}
                        className="medislot-nav-link rounded-xl border border-transparent px-3.5 py-2 text-[15px] font-medium text-slate-600 transition-colors duration-150 hover:bg-blue-50/70 hover:text-blue-700"
                    >
                        Appointments
                    </Link>
                    
                </li>
                

            )}

            
                
                {/* doctor navbar */}

                {isAuthenticated && user?.role === "admin" && (

                <li>
                    <Link
                        to="/admin/dashboard"
                        onClick={closeCollapsedMenu}
                        aria-current={isPathActive("/admin/dashboard") ? "page" : undefined}
                        className="medislot-nav-link rounded-xl border border-transparent px-3.5 py-2 text-[15px] font-medium text-slate-600 transition-colors duration-150 hover:bg-blue-50/70 hover:text-blue-700"
                    >
                        Dashboard
                    </Link>
                </li>

            )}

            {isAuthenticated && user?.role === "admin" && (

              <li>
                  <Link
                      to="/admin/departments"
                      onClick={closeCollapsedMenu}
                      aria-current={isPathActive("/admin/departments") ? "page" : undefined}
                      className="medislot-nav-link rounded-xl border border-transparent px-3.5 py-2 text-[15px] font-medium text-slate-600 transition-colors duration-150 hover:bg-blue-50/70 hover:text-blue-700"
                  >
                       Departments
                  </Link>
              </li>

          )}

              {isAuthenticated && user?.role === "admin" && (

                <li>
                    <Link
                        to="/admin/users"
                        onClick={closeCollapsedMenu}
                        aria-current={isPathActive("/admin/users") ? "page" : undefined}
                        className="medislot-nav-link rounded-xl border border-transparent px-3.5 py-2 text-[15px] font-medium text-slate-600 transition-colors duration-150 hover:bg-blue-50/70 hover:text-blue-700"
                    >
                         Users
                    </Link>
                </li>

                )}

                {isAuthenticated && user?.role === "admin" && (

                <li>
                    <Link
                        to="/admin/doctors"
                        onClick={closeCollapsedMenu}
                        aria-current={isPathActive("/admin/doctors") ? "page" : undefined}
                        className="medislot-nav-link rounded-xl border border-transparent px-3.5 py-2 text-[15px] font-medium text-slate-600 transition-colors duration-150 hover:bg-blue-50/70 hover:text-blue-700"
                    >
                         Doctors
                    </Link>
                </li>

                )}

                {isAuthenticated && user?.role === "admin" && (

                <li>
                    <Link
                        to="/admin/appointments"
                        onClick={closeCollapsedMenu}
                        aria-current={isPathActive("/admin/appointments") ? "page" : undefined}
                        className="medislot-nav-link rounded-xl border border-transparent px-3.5 py-2 text-[15px] font-medium text-slate-600 transition-colors duration-150 hover:bg-blue-50/70 hover:text-blue-700"
                    >
                         Appointments
                    </Link>
                </li>

                )}

                {isAuthenticated && user?.role === "admin" && (

                <li>
                    <Link
                        to="/admin/schedules"
                        onClick={closeCollapsedMenu}
                        aria-current={isPathActive("/admin/schedules") ? "page" : undefined}
                        className="medislot-nav-link rounded-xl border border-transparent px-3.5 py-2 text-[15px] font-medium text-slate-600 transition-colors duration-150 hover:bg-blue-50/70 hover:text-blue-700"
                    >
                         Schedules
                    </Link>
                </li>

                )}
                

                {isAuthenticated && user?.role === "doctor" && (

                <li>
                    <Link
                        to="/doctor/dashboard"
                        onClick={closeCollapsedMenu}
                        aria-current={isPathActive("/doctor/dashboard") ? "page" : undefined}
                        className="medislot-nav-link rounded-xl border border-transparent px-3.5 py-2 text-[15px] font-medium text-slate-600 transition-colors duration-150 hover:bg-blue-50/70 hover:text-blue-700"
                    >
                        Dashboard
                    </Link>
                </li>

            )}

            {isAuthenticated && user?.role === "doctor" && (

            <li>
                <Link
                    to="/doctor/appointments"
                    onClick={closeCollapsedMenu}
                    aria-current={isPathActive("/doctor/appointments") ? "page" : undefined}
                    className="medislot-nav-link rounded-xl border border-transparent px-3.5 py-2 text-[15px] font-medium text-slate-600 transition-colors duration-150 hover:bg-blue-50/70 hover:text-blue-700"
                >
                    My Appointments
                </Link>
            </li>

        )}

          {isAuthenticated && user?.role === "doctor" && (

            <li>
                <Link
                    to="/doctor/schedule"
                    onClick={closeCollapsedMenu}
                    aria-current={isPathActive("/doctor/schedule") ? "page" : undefined}
                    className="medislot-nav-link rounded-xl border border-transparent px-3.5 py-2 text-[15px] font-medium text-slate-600 transition-colors duration-150 hover:bg-blue-50/70 hover:text-blue-700"
                >
                    My Schedule
                </Link>
            </li>

        )}

            {/* admin navbar */}

            {/* Authentication Actions */}
           
          {isAuthenticated ? (

            <>

                <li className="medislot-auth-start">

                    <span className="px-4 py-2 text-sm font-semibold text-slate-700">
                        Hi, {user?.name}
                    </span>

                </li>

                <li>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
                    >
                        Logout
                    </button>

                </li>

            </>

        ) : (

            <>

                <li className="medislot-auth-start">

                    <Link
                        to="/login"
                        onClick={closeCollapsedMenu}
                        aria-current={isPathActive("/login") ? "page" : undefined}
                        className="medislot-login-btn rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-all duration-150 hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-700"
                    >
                        Login
                    </Link>

                </li>

                <li>

                    <Link
                        to="/register"
                        onClick={closeCollapsedMenu}
                        aria-current={isPathActive("/register") ? "page" : undefined}
                        className="medislot-register-btn group gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-teal-700 px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all duration-150 hover:-translate-y-px hover:from-blue-700 hover:to-teal-800 hover:shadow-md hover:shadow-teal-700/25 active:translate-y-0"
                    >
                        <span>Register</span>
                        <ArrowRight
                            aria-hidden="true"
                            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                        />
                    </Link>

                </li>

            </>

          )}
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
