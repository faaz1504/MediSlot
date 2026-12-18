import { Link } from "react-router-dom";
import { HeartPulse, ArrowUpRight } from "lucide-react";

function Footer() {
    return (
        <footer className="bg-blue-50 border-t border-blue-100 mt-12">

            <div className="max-w-7xl mx-auto px-6 py-12">

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">

                    {/* Brand */}
                    <div>
                        <Link to="/" className="flex items-center gap-2">
                            <div className="bg-gradient-to-br from-blue-600 to-teal-600 p-2 rounded-xl">
                                <HeartPulse size={24} className="text-white" />
                            </div>

                            <span className="text-2xl font-bold text-slate-800">
                                Medi<span className="text-blue-600">Slot</span>
                            </span>
                        </Link>

                        <p className="text-sm text-slate-600 mt-4 leading-relaxed max-w-sm">
                            Your health, our priority. Find the right doctor and make your healthcare journey simpler.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="font-semibold text-slate-800 mb-4">
                            Quick Links
                        </h3>

                        <div className="flex flex-col gap-3 text-sm">

                            <Link to="/" className="text-slate-600 hover:text-blue-600 transition">
                                Home
                            </Link>

                            <Link to="/doctors" className="text-slate-600 hover:text-blue-600 transition">
                                Find Doctors
                            </Link>

                            <Link to="/departments" className="text-slate-600 hover:text-blue-600 transition">
                                Departments
                            </Link>

                        </div>
                    </div>

                    {/* Patient Access */}
                    <div>
                        <h3 className="font-semibold text-slate-800 mb-4">
                            Patient Access
                        </h3>

                        <div className="flex flex-col gap-3 text-sm">

                            <Link to="/login" className="text-slate-600 hover:text-blue-600 transition flex items-center gap-1">
                                Login <ArrowUpRight size={14} />
                            </Link>

                            <Link to="/register" className="text-slate-600 hover:text-blue-600 transition flex items-center gap-1">
                                Register <ArrowUpRight size={14} />
                            </Link>

                        </div>
                    </div>

                </div>

                <div className="border-t border-blue-200 mt-10 pt-6">

                    <p className="text-sm text-slate-500 text-center">
                        © {new Date().getFullYear()} MediSlot. All rights reserved.
                    </p>

                </div>

            </div>

        </footer>
    );
}

export default Footer;